import prisma from "../prisma";
import { Role } from "@prisma/client";
import { emitNotification } from "./emitNotification";

interface NotifyParams {
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  userIds?: string[];
  roles?: Role[];
  entityType?: string;
  entityId?: string;
}

export class NotificationService {
  static async send(data: NotifyParams) {
    // 1️⃣ Resolve role-based users
    let roleUserIds: string[] = [];

    if (data.roles?.length) {
      const users = await prisma.users_data.findMany({
        where: {
          role: { in: data.roles },
          isActive: true,
          isRemoved: false,
        },
        select: { id: true },
      });

      roleUserIds = users.map((u) => u.id);
    }

    // 2️⃣ Merge userIds + role users
    const targetUserIds = Array.from(
      new Set([...(data.userIds || []), ...roleUserIds])
    );

    if (targetUserIds.length === 0) return;

    // 3️⃣ Create notification in DB
    const notification = await prisma.notification.create({
      data: {
        title: data.title,
        message: data.message,
        type: data.type,
        entityType: data.entityType,
        entityId: data.entityId,
      },
    });

    // 4️⃣ Link notification to users
    await prisma.user_notification.createMany({
      data: targetUserIds.map((userId) => ({
        userId,
        notificationId: notification.id,
      })),
    });

    // 5️⃣ Emit realtime to connected users
    targetUserIds.forEach((userId) => {
      emitNotification(userId, {
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        createdAt: notification.createdAt,
      });
    });
  }
}
