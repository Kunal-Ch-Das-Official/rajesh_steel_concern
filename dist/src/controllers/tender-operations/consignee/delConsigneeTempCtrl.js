"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const delConsigneeTempCtrl = async (req, res) => {
    const { consigneeId } = req.query;
    try {
        const consigneeIdStr = Array.isArray(consigneeId)
            ? consigneeId[0]
            : consigneeId;
        if (typeof consigneeIdStr !== "string") {
            return (0, notFoundRes_1.default)(res, "Invalid lprId provided.");
        }
        const updateStatus = await prisma_1.default.consignee_details.update({
            where: {
                id: consigneeIdStr,
            },
            data: {
                isRemoved: true,
            },
        });
        if (!updateStatus) {
            return (0, notImplementedError_1.default)(res, "Unable to remove requested resources due to some technical error. Please try again later.");
        }
        else {
            return (0, successRes_1.default)(res, "Requested consignee document has been successfully removed.");
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to remove requested resources due to internal server error. Please try again later.");
    }
};
exports.default = delConsigneeTempCtrl;
