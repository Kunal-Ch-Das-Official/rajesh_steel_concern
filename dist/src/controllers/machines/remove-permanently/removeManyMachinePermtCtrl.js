"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
/**
 * Permanently deletes (hard deletes) multiple machine records.
 * Allowed only if the records are already marked as removed (isRemoved = true).
 * @route DELETE /api/machines/permanent
 * @body { machineIds: string[] }
 */
const removeManyMachinePermtCtrl = async (req, res) => {
    try {
        const { machineIds } = req.body;
        // ✅ Validate request body
        if (!Array.isArray(machineIds) || machineIds.length === 0) {
            return (0, badRequestRes_1.default)(res, "Invalid or missing 'machineIds'. Expected a non-empty array of IDs.");
        }
        // ✅ Fetch all existing machines
        const existingMachines = await prisma_1.default.machine_list.findMany({
            where: { id: { in: machineIds } },
        });
        if (existingMachines.length === 0) {
            return (0, notFoundRes_1.default)(res, "No matching machine records found for the provided IDs.");
        }
        // ✅ Detect missing IDs
        const foundIds = existingMachines.map((m) => m.id);
        const missingIds = machineIds.filter((id) => !foundIds.includes(id));
        if (missingIds.length > 0) {
            return (0, notFoundRes_1.default)(res, `Some machine IDs were not found: ${missingIds.join(", ")}`);
        }
        // ✅ Only allow deletion for machines already soft-removed
        const notYetRemoved = existingMachines.filter((m) => !m.isRemoved);
        if (notYetRemoved.length > 0) {
            const machineNames = notYetRemoved
                .map((m) => m.machineName || m.id)
                .join(", ");
            return (0, notImplementedError_1.default)(res, `The following machines are not marked as removed and cannot be permanently deleted: ${machineNames}. Please soft-delete them first.`);
        }
        // ✅ Perform permanent deletion in a single transaction
        const deletedRecords = await prisma_1.default.$transaction(existingMachines.map((m) => prisma_1.default.machine_list.delete({
            where: { id: m.id },
        })));
        if (!deletedRecords || deletedRecords.length === 0) {
            return (0, notImplementedError_1.default)(res, "No records were deleted. Please try again later.");
        }
        // ✅ Return success
        return (0, successRes_1.default)(res, `${deletedRecords.length} machine record(s) permanently deleted successfully.`);
    }
    catch (error) {
        console.error("Permanent machine deletion error:", error);
        return (0, internalServerError_1.default)(res, error.message ||
            "An unexpected error occurred while permanently deleting machine records.");
    }
};
exports.default = removeManyMachinePermtCtrl;
