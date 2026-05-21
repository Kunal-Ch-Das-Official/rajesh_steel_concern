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
 * Soft deletes (marks as removed) multiple machine records.
 * @route PATCH /api/machines/remove
 * @body { machineIds: string[] }
 */
const removeManyMachineTempCtrl = async (req, res) => {
    try {
        const { machineIds } = req.body;
        // ✅ Validate input
        if (!Array.isArray(machineIds) || machineIds.length === 0) {
            return (0, badRequestRes_1.default)(res, "Invalid or missing 'machineIds'. Expected a non-empty array of IDs.");
        }
        // ✅ Fetch existing machines for validation
        const existingMachines = await prisma_1.default.machine_list.findMany({
            where: { id: { in: machineIds } },
        });
        if (existingMachines.length === 0) {
            return (0, notFoundRes_1.default)(res, "No matching machine records were found for the provided IDs.");
        }
        // ✅ Detect missing IDs (some might not exist)
        const foundIds = existingMachines.map((m) => m.id);
        const missingIds = machineIds.filter((id) => !foundIds.includes(id));
        if (missingIds.length > 0) {
            return (0, notFoundRes_1.default)(res, `Some machine IDs were not found: ${missingIds.join(", ")}`);
        }
        // ✅ Skip already removed records
        const notRemoved = existingMachines.filter((m) => !m.isRemoved);
        if (notRemoved.length === 0) {
            return (0, notImplementedError_1.default)(res, "All selected machines are already marked as removed.");
        }
        // ✅ Update all records in a single transaction
        const updatedRecords = await prisma_1.default.$transaction(notRemoved.map((m) => prisma_1.default.machine_list.update({
            where: { id: m.id },
            data: { isRemoved: true },
        })));
        if (!updatedRecords || updatedRecords.length === 0) {
            return (0, notImplementedError_1.default)(res, "Failed to update machine records. Please try again later.");
        }
        return (0, successRes_1.default)(res, `${updatedRecords.length} machine record(s) marked as removed successfully.`);
    }
    catch (error) {
        console.error("Error removing machines:", error);
        return (0, internalServerError_1.default)(res, error.message ||
            "An unexpected error occurred while removing machine records.");
    }
};
exports.default = removeManyMachineTempCtrl;
