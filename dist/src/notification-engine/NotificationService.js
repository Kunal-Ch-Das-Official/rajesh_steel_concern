"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const prisma_1 = __importDefault(require("../prisma"));
const emitNotification_1 = require("./emitNotification");
class NotificationService {
    static async send(data) {
        var _a;
        // 1️⃣ Resolve role-based users
        let roleUserIds = [];
        if ((_a = data.roles) === null || _a === void 0 ? void 0 : _a.length) {
            const users = await prisma_1.default.users_data.findMany({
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
        const targetUserIds = Array.from(new Set([...(data.userIds || []), ...roleUserIds]));
        if (targetUserIds.length === 0)
            return;
        // 3️⃣ Create notification in DB
        const notification = await prisma_1.default.notification.create({
            data: {
                title: data.title,
                message: data.message,
                type: data.type,
                entityType: data.entityType,
                entityId: data.entityId,
            },
        });
        // 4️⃣ Link notification to users
        await prisma_1.default.user_notification.createMany({
            data: targetUserIds.map((userId) => ({
                userId,
                notificationId: notification.id,
            })),
        });
        // 5️⃣ Emit realtime to connected users
        targetUserIds.forEach((userId) => {
            (0, emitNotification_1.emitNotification)(userId, {
                id: notification.id,
                title: notification.title,
                message: notification.message,
                type: notification.type,
                createdAt: notification.createdAt,
            });
        });
    }
}
exports.NotificationService = NotificationService;
