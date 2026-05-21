"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../../utils/responses/success-res/successRes"));
const badRequestRes_1 = __importDefault(require("../../../../utils/responses/client-error/badRequestRes"));
const removeOneLabourTempCtrl = async (req, res) => {
    const { labourId } = req.params;
    try {
        const isLabourExist = await prisma_1.default.labour_details.findUnique({
            where: {
                id: labourId,
            },
        });
        if (!isLabourExist)
            return (0, notFoundRes_1.default)(res, "Requested labour does not exist. Please check the details before removing it.");
        if (isLabourExist.isRemoved === true)
            return (0, badRequestRes_1.default)(res, `Labour details associated with id:${labourId} already been removed from this portal.`);
        const removeTemporary = await prisma_1.default.labour_details.update({
            where: {
                id: labourId,
            },
            data: {
                isRemoved: true,
            },
        });
        if (!removeTemporary) {
            return (0, notImplementedError_1.default)(res, "Unable to remove requested labour due to some technical issue. Please try again later.");
        }
        else {
            return (0, successRes_1.default)(res, "Requested labour details has been removed successfully.");
        }
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message ||
            "Unable to remove the requested labour details due to some technical server error.");
    }
};
exports.default = removeOneLabourTempCtrl;
