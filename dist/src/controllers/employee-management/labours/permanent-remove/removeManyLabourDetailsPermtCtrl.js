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
const removeManyLabourDetailsPermtCtrl = async (req, res) => {
    const { laboursId } = req.body;
    // Validate input early
    if (!Array.isArray(laboursId) || laboursId.length === 0) {
        return (0, unprocessableRes_1.default)(res, "Invalid request. 'laboursId' must be a non-empty array.");
    }
    try {
        for (const givenId of laboursId) {
            const findRequestedLabour = await prisma_1.default.labour_details.findUnique({
                where: { id: givenId },
            });
            if (!findRequestedLabour) {
                return (0, notFoundRes_1.default)(res, `Labour details id:${givenId} does not exist.`);
            }
            if (findRequestedLabour.isRemoved === true) {
                await prisma_1.default.labour_details.delete({
                    where: { id: findRequestedLabour.id },
                });
            }
            else {
                return (0, badRequestRes_1.default)(res, `Request is invalid. Labour id:${givenId} is not marked as removed yet.`);
            }
        }
        // If all deletions succeeded
        return (0, successRes_1.default)(res, "Requested labour details have been successfully removed.");
    }
    catch (error) {
        console.error("Error deleting labour details:", error);
        return (0, notImplementedError_1.default)(res, "Something went wrong. Unable to remove labour details, please try again later.");
    }
};
exports.default = removeManyLabourDetailsPermtCtrl;
