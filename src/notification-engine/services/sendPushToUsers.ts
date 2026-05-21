import webPush from "../../config/webPush";
import prisma from "../../prisma";

export const sendPushToUsers = async (userIds: string[], payload: any) => {
  const subscriptions = await prisma.push_subscription.findMany({
    where: { userId: { in: userIds } },
  });

  for (const sub of subscriptions) {
    try {
      await webPush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        },
        JSON.stringify(payload)
      );
    } catch (error) {
      // Remove expired subscriptions
      await prisma.push_subscription.delete({
        where: { endpoint: sub.endpoint },
      });
    }
  }
};
