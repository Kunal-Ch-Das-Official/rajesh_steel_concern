"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const notFoundRes_1 = __importDefault(require("../../../../../utils/responses/client-error/notFoundRes"));
const prisma_1 = __importDefault(require("../../../../../prisma"));
const notImplementedError_1 = __importDefault(require("../../../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../../../../utils/responses/server-error/internalServerError"));
/**
 * Permanently deletes a production record only if it is already marked as removed.
 * @route DELETE /api/production/:recordId/permanent
 */
const delOneProductionRecordPermtCtrl = async (req, res) => {
    try {
        const { recordId } = req.params;
        // ✅ Validate recordId early
        if (!recordId || typeof recordId !== "string") {
            return (0, notFoundRes_1.default)(res, "Invalid or missing record ID. Please provide a valid record identifier.");
        }
        // ✅ Check if the record exists
        const existingRecord = await prisma_1.default.inhouse_production.findUnique({
            where: { id: recordId },
        });
        if (!existingRecord) {
            return (0, notFoundRes_1.default)(res, "Production record not found. Please provide a valid record ID.");
        }
        // ✅ Allow permanent deletion only if it was previously marked as removed
        if (!existingRecord.isRemoved) {
            return (0, notImplementedError_1.default)(res, "This record is not marked as removed. Please soft-delete it first before permanent removal.");
        }
        // ✅ Perform deletion
        await prisma_1.default.inhouse_production.delete({
            where: { id: recordId },
        });
        return (0, successRes_1.default)(res, "Production record has been permanently deleted successfully.");
    }
    catch (error) {
        console.error("Permanent deletion error:", error);
        return (0, internalServerError_1.default)(res, error.message ||
            "An unexpected error occurred while permanently deleting the record.");
    }
};
exports.default = delOneProductionRecordPermtCtrl;
