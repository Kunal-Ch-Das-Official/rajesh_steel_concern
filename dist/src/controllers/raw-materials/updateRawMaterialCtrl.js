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
const client_1 = require("@prisma/client/runtime/client");
const updateRawMaterialCtrl = async (req, res) => {
    const { itemId } = req.params;
    const { itemName, ratePerKg, weightPerPcs, inwardCarriageCharges } = req.body;
    try {
        const prevData = await prisma_1.default.raw_materials.findUnique({
            where: {
                id: itemId,
            },
        });
        if (!prevData) {
            return (0, notFoundRes_1.default)(res, "Requested raw material is not exist. Or something went wrong, try again later.");
        }
        const updatedItemName = !itemName ? prevData.itemName : itemName;
        const updatedRate = !ratePerKg ? prevData.ratePerKg : ratePerKg;
        const updatedWeightPerPcs = !weightPerPcs
            ? prevData.weightPerPcs
            : weightPerPcs;
        const updatedInwardCarriageCost = !inwardCarriageCharges ? prevData.inwardCarriageCharge : inwardCarriageCharges;
        const updateData = await prisma_1.default.raw_materials.update({
            where: {
                id: itemId,
            },
            data: {
                itemName: String(updatedItemName),
                ratePerKg: new client_1.Decimal(updatedRate),
                weightPerPcs: new client_1.Decimal(updatedWeightPerPcs),
                inwardCarriageCharge: new client_1.Decimal(updatedInwardCarriageCost),
                updatedAt: new Date(),
            },
        });
        if (!updateData) {
            return (0, notImplementedError_1.default)(res, "An unexpected error occurred, Please try again later.");
        }
        else {
            return (0, successRes_1.default)(res, "Requested raw material record has been updated.");
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = updateRawMaterialCtrl;
