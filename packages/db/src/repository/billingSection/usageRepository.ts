import mongoose from 'mongoose';
import UsageModel from "../../model/billingDomainModel/usage.model.js";
import { PeriodicUsage, UsageSchemaType } from "../../types/billingTypes/usage.types.js";



export const usageRepository = {
    getUsageBySubscriptionId,
    addUsage,
    updateUsageBySubscriptionId
}




async function getUsageBySubscriptionId(subscriptionId: mongoose.Types.ObjectId, userId: mongoose.Types.ObjectId) {
    const usage = await UsageModel.findOne(
        { subscriptionId: subscriptionId, userId: userId },
        { _id: 0, __v: 0 }
    ).lean();

    if (!usage) {
        return null;
    }
    return usage as UsageSchemaType;
}

async function addUsage(usage: UsageSchemaType, session?: mongoose.ClientSession) {
    return UsageModel.create(usage, { session });
}

async function updateUsageBySubscriptionId(subscriptionId: mongoose.Types.ObjectId, userId: mongoose.Types.ObjectId, changes: PeriodicUsage, session?: mongoose.ClientSession) {
    return UsageModel.findOneAndUpdate(
        { subscriptionId: subscriptionId, userId: userId },
        changes,
        { new: true, session }
    )
}