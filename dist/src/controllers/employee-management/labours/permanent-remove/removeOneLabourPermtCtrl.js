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
const removeOneLabourPermtCtrl = async (req, res) => {
    const { labourId } = req.params;
    try {
        const fetchRequestedLabourDetails = await prisma_1.default.labour_details.findUnique({
            where: {
                id: labourId,
            },
        });
        if (!fetchRequestedLabourDetails)
            return (0, notFoundRes_1.default)(res, "Requested labour data does not exist or something went wrong. Please try again later.");
        const removeLabourData = fetchRequestedLabourDetails.isRemoved === true
            ? await prisma_1.default.labour_details.delete({
                where: {
                    id: labourId,
                },
            })
            : null;
        if (!removeLabourData)
            return (0, notImplementedError_1.default)(res, "Unable to remove requested labour details due to some technical error. Please try again later.");
        (0, successRes_1.default)(res, "Requested labour data has been removed permanently from our records.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to remove requested labour data due to some internal server error, Please try again.");
    }
};
exports.default = removeOneLabourPermtCtrl;
