"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../utils/responses/client-error/unprocessableRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const cloudDestroyer_1 = __importDefault(require("../../helper/asset-handler/cloudDestroyer"));
const delPaymentRecordPermtCtrl = async (req, res) => {
    const { recordId } = req.params;
    try {
        const isRecordExist = await prisma_1.default.generate_weekly_payment.findUnique({
            where: {
                id: recordId,
            },
        });
        if (!isRecordExist) {
            return (0, notFoundRes_1.default)(res, "Requested payment record was not found. Please check the credential and try again.");
        }
        else {
            if (isRecordExist.isRemoved !== true) {
                return (0, unprocessableRes_1.default)(res, "The requested record is not been removed from portal, Can't remove permanently.");
            }
            else {
                const { publicId } = isRecordExist.paymentVoucher;
                await (0, cloudDestroyer_1.default)(publicId).catch((error) => {
                    console.log(`Unable to remove cloud asset due to ${error.message}`);
                });
                const removePermanently = await prisma_1.default.generate_weekly_payment.delete({
                    where: {
                        id: recordId,
                    },
                });
                if (!removePermanently) {
                    return (0, notImplementedError_1.default)(res, "Something went wrong, Please try again later.");
                }
                else {
                    return (0, successRes_1.default)(res, "Requested payment record has been removed permanently.");
                }
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to remove requested record permanently due to some internal server error, Please try again later.");
    }
};
exports.default = delPaymentRecordPermtCtrl;
