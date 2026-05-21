"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const unauthorizedRes_1 = __importDefault(require("../../utils/responses/client-error/unauthorizedRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const savePushSubscriptionCtrl = async (req, res) => {
    const currentUser = req.currentUser;
    const { endpoint, keys } = req.body;
    try {
        if (!currentUser) {
            return (0, unauthorizedRes_1.default)(res, "Requested user is unauthorized, Please sign up or login to get access.");
        }
        else {
            const userId = currentUser.id;
            const addNewSubscriptionRecord = await prisma_1.default.push_subscription.upsert({
                where: { endpoint },
                update: { userId },
                create: {
                    userId,
                    endpoint,
                    p256dh: keys.p256dh,
                    auth: keys.auth,
                },
            });
            if (!addNewSubscriptionRecord) {
                return (0, notImplementedError_1.default)(res, "Subscription record were not stored, Please try again later.");
            }
            else {
                (0, successRes_1.default)(res, "");
            }
        }
    }
    catch (error) {
        (0, internalServerError_1.default)(res, "Something went wrong. (Internal Server Error)");
    }
};
exports.default = savePushSubscriptionCtrl;
