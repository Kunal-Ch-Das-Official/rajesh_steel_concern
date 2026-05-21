"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../../../../utils/responses/client-error/unprocessableRes"));
const notImplementedError_1 = __importDefault(require("../../../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../../../../utils/responses/server-error/internalServerError"));
/**
 * Permanently deletes multiple production records
 * — Only if each is already marked as removed.
 * @route DELETE /api/production/permanent
 * @body { recordIds: string[] }
 */
const delManyProductionRecordPermtCtrl = async (req, res) => {
    try {
        const { recordIds } = req.body;
        // ✅ Validate body input
        if (!Array.isArray(recordIds) || recordIds.length === 0) {
            return (0, badRequestRes_1.default)(res, "Invalid or missing record IDs. Expecting a non-empty array of IDs.");
        }
        // ✅ Fetch all existing records for given IDs
        const existingRecords = await prisma_1.default.inhouse_production.findMany({
            where: { id: { in: recordIds } },
        });
        // ✅ Handle missing records
        const foundIds = existingRecords.map((r) => r.id);
        const missingIds = recordIds.filter((id) => !foundIds.includes(id));
        if (missingIds.length > 0) {
            return (0, notFoundRes_1.default)(res, `Some records were not found: ${missingIds.join(", ")}`);
        }
        // ✅ Filter out records that are not yet marked as removed
        const notRemovedRecords = existingRecords.filter((r) => !r.isRemoved);
        if (notRemovedRecords.length > 0) {
            const names = notRemovedRecords
                .map((r) => r.typeOfWork || r.id)
                .join(", ");
            return (0, unprocessableRes_1.default)(res, `The following records are not marked as removed: ${names}. Please soft-delete them first.`);
        }
        // ✅ Perform deletion in a single transaction for safety
        const deleteResult = await prisma_1.default.$transaction(recordIds.map((id) => prisma_1.default.inhouse_production.delete({
            where: { id },
        })));
        if (!deleteResult || deleteResult.length === 0) {
            return (0, notImplementedError_1.default)(res, "No records were deleted. Please try again later.");
        }
        return (0, successRes_1.default)(res, `${deleteResult.length} production record(s) have been permanently deleted successfully.`);
    }
    catch (error) {
        console.error("Permanent multi-delete error:", error);
        return (0, internalServerError_1.default)(res, error.message ||
            "An unexpected error occurred while permanently deleting production records.");
    }
};
exports.default = delManyProductionRecordPermtCtrl;
