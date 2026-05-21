"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const unauthorizedRes_1 = __importDefault(require("../../../utils/responses/client-error/unauthorizedRes"));
const fetchCostingNotificationCtrl = async (req, res) => {
    const currentUser = req.currentUser;
    if (!currentUser) {
        return (0, unauthorizedRes_1.default)(res, "Requested user is not authorized. Please login.");
    }
    try {
        const notifications = await prisma_1.default.user_notification.findMany({
            where: {
                userId: currentUser.id,
            },
            include: {
                notification: {
                    select: {
                        id: true,
                        title: true,
                        message: true,
                        type: true,
                        entityType: true,
                        entityId: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        res.status(200).json(notifications);
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message || "Internal server error.");
    }
};
exports.default = fetchCostingNotificationCtrl;
