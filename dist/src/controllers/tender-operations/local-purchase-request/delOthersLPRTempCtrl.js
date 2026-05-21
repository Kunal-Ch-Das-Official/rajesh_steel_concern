"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const delOthersLPRTempCtrl = async (req, res) => {
    const { lprId } = req.query;
    try {
        const lprIdStr = Array.isArray(lprId) ? lprId[0] : lprId;
        if (typeof lprIdStr !== "string") {
            return (0, notFoundRes_1.default)(res, "Invalid lprId provided.");
        }
        const isExistingLprDetails = await prisma_1.default.others_tender_quotation.findUnique({
            where: {
                id: lprIdStr,
            },
        });
        if (!isExistingLprDetails) {
            return (0, notFoundRes_1.default)(res, "Requested resources with this identifier does not exist.");
        }
        else {
            const changeRemoveStatus = await prisma_1.default.others_tender_quotation.update({
                where: {
                    id: lprIdStr,
                },
                data: {
                    isRemoved: true,
                },
            });
            if (!changeRemoveStatus) {
                return (0, notImplementedError_1.default)(res, "Unable to remove this resources due to some technical error, please try again later.");
            }
            else {
                (0, successRes_1.default)(res, "Requested resources has been successfully removed.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message);
    }
};
exports.default = delOthersLPRTempCtrl;
