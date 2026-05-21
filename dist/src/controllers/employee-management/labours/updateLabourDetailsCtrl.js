"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const updateLabourDetailsCtrl = async (req, res) => {
    const { labourId } = req.params;
    const { labourName, phoneNumber, dailyWage, isFixedWage, } = req.body;
    try {
        const fetchPrevData = await prisma_1.default.labour_details.findUnique({
            where: { id: labourId },
        });
        if (!fetchPrevData)
            return (0, notFoundRes_1.default)(res, "Requested labour details was not found in the record, Please check the details before request.");
        const updatedLabourName = !labourName
            ? fetchPrevData.labourName
            : labourName;
        const updatePhoneNumber = !phoneNumber
            ? fetchPrevData.phoneNumber
            : phoneNumber;
        const updatedDailyWages = !dailyWage ? fetchPrevData.dailyWage : dailyWage;
        const updatedFixedWage = isFixedWage === null
            ? fetchPrevData.isFixedWage
            : isFixedWage;
        const updateRequestedLabour = await prisma_1.default.labour_details.update({
            where: {
                id: labourId,
            },
            data: {
                labourName: updatedLabourName,
                phoneNumber: updatePhoneNumber,
                dailyWage: updatedDailyWages,
                isFixedWage: updatedFixedWage,
            },
        });
        if (!updateRequestedLabour)
            return (0, notImplementedError_1.default)(res, "Unable to update requested labour details due to some internal server error. Please try again later.");
        (0, successRes_1.default)(res, "Labour details has been updated successfully.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to update requested labour details due to some internal server error. Please try again later.");
    }
};
exports.default = updateLabourDetailsCtrl;
