"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
const cloudDestroyer_1 = __importDefault(require("../../../helper/asset-handler/cloudDestroyer"));
const removeCostingSheetLedger_1 = require("../../../ledgers/controllers/costing-sheet-ledger/removeCostingSheetLedger");
const delOneCostingReportPermtCtrl = async (req, res) => {
    var _a;
    const { costingReportId } = req.params;
    try {
        // STEP 1: Fetch both records (no deletes)
        const costingSheetData = await prisma_1.default.tender_costing.findUnique({
            where: { id: costingReportId },
        });
        if (!costingSheetData) {
            return (0, notImplementedError_1.default)(res, "Unable to remove tender costing sheet. It may not exist.");
        }
        if (costingSheetData.isApproved === true) {
            return (0, unprocessableRes_1.default)(res, "Requested costing sheet is already approved by director so it can't be updated.");
        }
        const costingRaw = await prisma_1.default.tender_costing_raw_data.findFirst({
            where: { costingSheetId: costingReportId },
        });
        if (!costingRaw) {
            return (0, notImplementedError_1.default)(res, "Unable to remove tender costing raw data. It may not exist.");
        }
        // STEP 2: Remove cloud asset BEFORE DB transaction (safe)
        const costingSheetPublicId = (_a = costingSheetData.costingSheet) === null || _a === void 0 ? void 0 : _a.publicId;
        if (costingSheetPublicId) {
            try {
                await (0, cloudDestroyer_1.default)(costingSheetPublicId);
            }
            catch (error) {
                return (0, notImplementedError_1.default)(res, "Unable to remove tender costing sheet from cloud. It may not exist.");
            }
        }
        // STEP 3: Do DB delete inside transaction ONLY if everything succeeded
        await prisma_1.default.$transaction(async (tx) => {
            await tx.tender_costing_raw_data.delete({
                where: { id: costingRaw.id },
            });
            await tx.tender_costing.delete({
                where: { id: costingReportId },
            });
        });
        costingReportId && (await (0, removeCostingSheetLedger_1.removeCostingSheetLedger)(costingReportId));
        // SUCCESS
        return (0, successRes_1.default)(res, "Tender costing sheet and raw data successfully removed.");
    }
    catch (error) {
        console.error("Delete costing error:", error);
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong. Please try again later.");
    }
};
exports.default = delOneCostingReportPermtCtrl;
