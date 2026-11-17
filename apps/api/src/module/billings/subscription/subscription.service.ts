import mongoose from "mongoose";
import { plansRepository } from "@repo/db/repository/billingSection/planRepository"
import { subscriptionRepository } from "@repo/db/repository/billingSection/subscriptionRepository"
import { PaymentProviderType } from "@repo/db/types/billingTypes/subscription.types";
import { ApiError } from "@/shared/error/apiError.js";
import { withTransaction } from "@repo/db/utils/transactions";



class SubscriptionServices {


    async assignFreePlan(userId: mongoose.Types.ObjectId) {

        const freePlan = await plansRepository.getPlanBySlug("free");
        if (!freePlan) {
            throw new Error("Free plan not found");
        }

        await subscriptionRepository.addSubscription({
            userId: userId,
            planId: freePlan._id,
            planSnapshot: {
                name: freePlan.name,
                slug: freePlan.slug,
                pricing: freePlan.pricing,
                limits: freePlan.limits
            },
            status: "active",
            currentPeriod: {
                startDate: new Date(),
                endDate: null
            },
            provider: "none",
            providerCustomerId: null,
            providerSubscriptionId: null,
            createdAt: new Date(),
            updatedAt: new Date()
        })

    }

    async getUserSubscription(userId: mongoose.Types.ObjectId) {
        const subscription = await subscriptionRepository.getSubscriptionByUserId(userId);
        return subscription;
    }

    async assignPaidPlan(userId: mongoose.Types.ObjectId, planId: mongoose.Types.ObjectId, provider: PaymentProviderType, providerCustomerId: string, providerSubscriptionId: string) {

        const plan = await plansRepository.getPlanById(planId);
        if (!plan || plan.status !== "active") {
            throw ApiError.unauthorized("Plan not found or inactive");
        }

        const subscription = await subscriptionRepository.getActiveByUserId(userId);
        if (!subscription) {
            throw ApiError.unauthorized("Active subscription not found");
        }



        if (subscription.planId.toString() === planId.toString()) {
            throw ApiError.forbidden("User is already subscribed to this plan");
        }

        const effectiveDate = new Date();

        withTransaction(async (session) => {
            // update the current subscription to replaced
            await subscriptionRepository.updateById(
                subscription._id,
                {
                    status: "replaced",
                    currentPeriod: {
                        startDate: subscription.currentPeriod.startDate,
                        endDate: effectiveDate,
                    }

                },
                session
            )
            // add the new subscription
            await subscriptionRepository.addSubscription({
                userId: userId,
                planId: plan._id,
                planSnapshot: {
                    name: plan.name,
                    slug: plan.slug,
                    pricing: plan.pricing,
                    limits: plan.limits
                },
                status: "active",
                currentPeriod: {
                    startDate: effectiveDate,
                    endDate: new Date(
                        effectiveDate.getTime() + 30 * 24 * 60 * 60 * 1000 // expire in 30 days
                    )
                },
                provider,
                providerCustomerId,
                providerSubscriptionId,
                createdAt: new Date(),
                updatedAt: new Date()
            }, session)

        })

    }


    async cancelSubscription(userId: mongoose.Types.ObjectId, planId: mongoose.Types.ObjectId) {

        const subscription = await subscriptionRepository.getActiveByUserId(userId);
        if (!subscription) {
            throw ApiError.unauthorized("No active subscription found for the user");
        }

        if (subscription.planSnapshot.slug === "free") {
            throw ApiError.forbidden("Cannot cancel the free plan subscription");
        }

        const freePlan = await plansRepository.getPlanBySlug("free");

        if (!freePlan) {
            throw ApiError.unauthorized("Free plan not found");
        }

        withTransaction(async (session) => {

            // cancel the current subscription
            await subscriptionRepository.updateById(subscription._id, {
                status: "canceled",
                currentPeriod: {
                    startDate: subscription.currentPeriod.startDate,
                    endDate: new Date()
                }
            }, session)

            // assign the free plan
            await subscriptionRepository.updateByPlanId(freePlan._id, {
                status: "active",
                currentPeriod: {
                    startDate: new Date(),
                    endDate: null
                }
            }, session)



        })

    }

    async hasActiveSubscription(userId: mongoose.Types.ObjectId) {
        const subscription = await subscriptionRepository.getActiveByUserId(userId);
        return subscription !== null;
    }


}

const subscriptionService = new SubscriptionServices();
export default subscriptionService;