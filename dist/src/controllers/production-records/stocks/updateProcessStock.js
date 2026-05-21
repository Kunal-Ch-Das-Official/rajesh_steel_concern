"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const updateProcessStock = async (req, res) => {
    const { productionProcessId } = req.params;
    const { achievedQty, rejectedQty, } = req.body;
    if (!productionProcessId) {
        return (0, notFoundRes_1.default)(res, "Production process id is required.");
    }
    if (typeof achievedQty !== "number" ||
        typeof rejectedQty !== "number" ||
        achievedQty < 0 ||
        rejectedQty < 0) {
        return (0, notImplementedError_1.default)(res, "Invalid quantity values.");
    }
    try {
        const updateQty = await prisma_1.default.achieved_qty_from_process.update({
            where: {
                productionProcessId,
            },
            data: {
                achivedQtyNos: {
                    increment: achievedQty,
                },
                rejectionQty: {
                    increment: rejectedQty,
                },
                finalQtyNos: {
                    increment: Number(achievedQty) - Number(rejectedQty),
                },
            },
        });
        if (!updateQty) {
            return (0, notImplementedError_1.default)(res, "Unable to update stock due to internal server error. Try again");
        }
        return (0, successRes_1.default)(res, "Achieved quantity updated successfully.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = updateProcessStock;
