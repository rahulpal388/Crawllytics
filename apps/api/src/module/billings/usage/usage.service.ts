import mongoose from 'mongoose';
import { subscriptionRepository } from "@repo/db/repository/billingSection/subscriptionRepository"
import { ApiError } from '@/shared/error/apiError.js';
import { usageRepository } from "@repo/db/repository/billingSection/usageRepository";
import { PeriodicUsage } from '@repo/db/types/billingTypes/usage.types';

/*
getCurrentUsage()
incrementCrawlUsage()
canStartCrawl()
resetUsagePeriod()
createUsageForSubscription()

*/

class UsageService {

    async getUsageData(userId: mongoose.Types.ObjectId) {
        const subscription = await subscriptionRepository.getActiveByUserId(userId);

        if (!subscription) {
            throw ApiError.unauthorized("Active subscription not found");
        }

        const usage = await usageRepository.getUsageBySubscriptionId(subscription._id, userId);
        if (!usage) {
            throw ApiError.unauthorized("Usage data not found");
        }

        return usage;
    }

    async updateUsageData(userId: mongoose.Types.ObjectId, subscriptionId: mongoose.Types.ObjectId, changes: PeriodicUsage) {
        return await usageRepository.updateUsageBySubscriptionId(subscriptionId, userId, changes);
    }

}


const usageService = new UsageService();
export default usageService;