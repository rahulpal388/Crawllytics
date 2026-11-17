import SubscriptionModel from "../../model/billingDomainModel/subscription.model.js";
import { SubscriptionSchemaType } from "../../types/billingTypes/subscription.types.js";
import mongoose from "mongoose";

export const subscriptionRepository = {
    addSubscription,
    getSubscriptionByUserId,
    getActiveByUserId,
    updateById,
    updateByPlanId
}



async function addSubscription(subscription: SubscriptionSchemaType, session?: mongoose.ClientSession) {
    return SubscriptionModel.create(subscription, { session });
}

async function getSubscriptionByUserId(userId: mongoose.Types.ObjectId) {

    const subscription = await SubscriptionModel.findOne({ userId: userId }).lean();

    if (!subscription) {
        return null;
    }
    return subscription;
}


async function getActiveByUserId(userID: mongoose.Types.ObjectId) {
    return SubscriptionModel.findOne({ userId: userID, status: "active" }).lean();

}


async function updateById(subscriptionId: mongoose.Types.ObjectId, changes: Partial<SubscriptionSchemaType>, session?: mongoose.ClientSession) {
    return SubscriptionModel.findByIdAndUpdate(subscriptionId, changes, { new: true, session }).lean();
}

async function updateByPlanId(planId: mongoose.Types.ObjectId, changes: Partial<SubscriptionSchemaType>, session?: mongoose.ClientSession) {
    return SubscriptionModel.updateMany({ planId: planId }, changes, { session });
}