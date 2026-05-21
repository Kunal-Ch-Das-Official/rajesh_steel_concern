"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPushToUsers = void 0;
const webPush_1 = __importDefault(require("../../config/webPush"));
const prisma_1 = __importDefault(require("../../prisma"));
const sendPushToUsers = async (userIds, payload) => {
    const subscriptions = await prisma_1.default.push_subscription.findMany({
        where: { userId: { in: userIds } },
    });
    for (const sub of subscriptions) {
        try {
            await webPush_1.default.sendNotification({
                endpoint: sub.endpoint,
                keys: {
                    p256dh: sub.p256dh,
                    auth: sub.auth,
                },
            }, JSON.stringify(payload));
        }
        catch (error) {
            // Remove expired subscriptions
            await prisma_1.default.push_subscription.delete({
                where: { endpoint: sub.endpoint },
            });
        }
    }
};
exports.sendPushToUsers = sendPushToUsers;
