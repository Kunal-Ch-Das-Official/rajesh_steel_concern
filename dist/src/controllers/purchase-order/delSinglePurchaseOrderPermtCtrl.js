"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const cloudDestroyer_1 = __importDefault(require("../../helper/asset-handler/cloudDestroyer"));
/**
 * Permanently delete purchase order (hard delete)
 * Idempotent & safe for high-traffic environments
 */
const delSinglePurchaseOrderPermtCtrl = async (req, res) => {
    const { orderId } = req.params;
    if (!orderId) {
        return (0, notFoundRes_1.default)(res, "Purchase order id is required.");
    }
    try {
        /**
         * Fetch required assets BEFORE deletion
         * (delete() will remove access)
         */
        const order = await prisma_1.default.purchase_orders.findUnique({
            where: { id: orderId },
            select: {
                id: true,
                letterOfAcceptance: true,
                purchaseOrderDocs: true,
            },
        });
        if (!order) {
            return (0, notFoundRes_1.default)(res, "Purchase order not found.");
        }
        /**
         * Hard delete (idempotent-safe)
         * deleteMany does NOT throw if record is missing
         */
        await prisma_1.default.purchase_orders.deleteMany({
            where: { id: orderId },
        });
        /**
         * Fire-and-forget cloud cleanup
         * Never block API response
         */
        queueCloudCleanup(order.letterOfAcceptance, order.purchaseOrderDocs);
        return (0, successRes_1.default)(res, "Purchase order permanently removed successfully.");
    }
    catch (error) {
        console.error("Permanent delete purchase order failed:", error);
        return (0, internalServerError_1.default)(res, "Unable to remove purchase order at the moment. Please try again later.");
    }
};
exports.default = delSinglePurchaseOrderPermtCtrl;
/**
 * Cloud cleanup helper
 * Non-blocking, failure-tolerant
 */
const queueCloudCleanup = async (loa, po) => {
    try {
        const tasks = [];
        if (loa === null || loa === void 0 ? void 0 : loa.publicId) {
            tasks.push((0, cloudDestroyer_1.default)(loa.publicId));
        }
        if (po === null || po === void 0 ? void 0 : po.publicId) {
            tasks.push((0, cloudDestroyer_1.default)(po.publicId));
        }
        await Promise.allSettled(tasks);
    }
    catch (error) {
        /**
         * Never throw
         * Forward to monitoring in production (Sentry / Datadog)
         */
        console.warn("Cloud cleanup failed:", error);
    }
};
