"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const updateProcessStatusCtrl = async (req, res) => {
    const { processId } = req.params;
    try {
        // 1. Fetch only necessary fields to check current status
        const currentProcess = await prisma_1.default.production_process.findUnique({
            where: { id: processId },
            select: {
                id: true,
                isFinished: true,
                status: true,
            },
        });
        // 2. Handle non-existent process
        if (!currentProcess) {
            return (0, notFoundRes_1.default)(res, "Requested process does not exist.");
        }
        // 3. IDEMPOTENCY CHECK: If already finished, do not run the update query
        if (currentProcess.isFinished || currentProcess.status === "COMPLETED") {
            return (0, successRes_1.default)(res, "Process is already marked as completed. No changes made.");
        }
        // 4. Perform update only if status needs changing
        const updateProcessStatus = await prisma_1.default.production_process.update({
            where: { id: processId },
            data: {
                isFinished: true,
                status: "COMPLETED",
            },
        });
        return (0, successRes_1.default)(res, "Process status has been updated successfully.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again or contact to support.");
    }
};
exports.default = updateProcessStatusCtrl;
