"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../../../utils/responses/client-error/unprocessableRes"));
const notImplementedError_1 = __importDefault(require("../../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../../utils/responses/success-res/successRes"));
const badRequestRes_1 = __importDefault(require("../../../../utils/responses/client-error/badRequestRes"));
const deleteManyLabourDetailsTempCtrl = async (req, res) => {
    const { laboursId } = req.body;
    // Validate request body early
    if (!Array.isArray(laboursId) || laboursId.length === 0) {
        return (0, unprocessableRes_1.default)(res, "Invalid request. 'laboursId' must be a non-empty array.");
    }
    try {
        for (const givenId of laboursId) {
            const findRequestedLabourData = await prisma_1.default.labour_details.findUnique({
                where: { id: givenId },
            });
            if (!findRequestedLabourData) {
                return (0, notFoundRes_1.default)(res, `Labour details associated with id:${givenId} do not exist.`);
            }
            if (findRequestedLabourData.isRemoved === true) {
                return (0, badRequestRes_1.default)(res, `Labour details associated with id:${givenId} have already been removed from this portal.`);
            }
            await prisma_1.default.labour_details.update({
                where: { id: findRequestedLabourData.id },
                data: { isRemoved: true },
            });
        }
        // ✅ Only one response after all updates succeed
        return (0, successRes_1.default)(res, "Requested labour details have been successfully marked as removed from this portal.");
    }
    catch (error) {
        console.error("Error while removing labour details:", error);
        return (0, notImplementedError_1.default)(res, "Something went wrong. Unable to remove labour data due to an internal server issue. Please try again later.");
    }
};
exports.default = deleteManyLabourDetailsTempCtrl;
