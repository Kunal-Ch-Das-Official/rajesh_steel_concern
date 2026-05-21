"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const delOthersLPRPermtCtrl = async (req, res) => {
    const { lprId } = req.query;
    try {
        // Ensure lprId is a string
        const lprIdStr = Array.isArray(lprId) ? lprId[0] : lprId;
        if (typeof lprIdStr !== "string") {
            return (0, notFoundRes_1.default)(res, "Invalid lprId provided.");
        }
        const isExistingData = await prisma_1.default.others_tender_quotation.findUnique({
            where: {
                id: lprIdStr,
            },
        });
        if (!isExistingData) {
            return (0, notFoundRes_1.default)(res, "Requested resources does not exist, please check the credential.");
        }
        else {
            if (isExistingData.isRemoved === false) {
                return (0, badRequestRes_1.default)(res, "Requested item not been removed from this portal. Invalid Request");
            }
            const removeResource = await prisma_1.default.others_tender_quotation.delete({
                where: {
                    id: lprIdStr,
                },
            });
            if (!removeResource) {
                return (0, notImplementedError_1.default)(res, "Unable to remove requested resources due to some technical issue, please try again later.");
            }
            else {
                (0, successRes_1.default)(res, "Requested resources has been removed successfully.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to remove requested resources due to some internal server error");
    }
};
exports.default = delOthersLPRPermtCtrl;
