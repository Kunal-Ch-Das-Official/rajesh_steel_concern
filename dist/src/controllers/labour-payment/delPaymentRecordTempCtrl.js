"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const delPaymentRecordTempCtrl = async (req, res) => {
    const { recordId } = req.params;
    try {
        const isRecordExist = await prisma_1.default.generate_weekly_payment.findUnique({
            where: {
                id: recordId,
            },
        });
        if (!isRecordExist) {
            return (0, notFoundRes_1.default)(res, "Requested record was not found, Please check the credentials and try again later.");
        }
        const updateStatus = await prisma_1.default.generate_weekly_payment.update({
            where: {
                id: recordId,
            },
            data: {
                isRemoved: true,
            },
        });
        if (!updateStatus) {
            return (0, notImplementedError_1.default)(res, "Unable to remove requested payment record due to internal server error please try again later.");
        }
        return (0, successRes_1.default)(res, "Requested payment record has been removed successfully.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to remove payment record due to some internal server error, Please try again later.");
    }
};
exports.default = delPaymentRecordTempCtrl;
