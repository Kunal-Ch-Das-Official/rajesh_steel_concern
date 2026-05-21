"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../../utils/responses/client-error/notFoundRes"));
const fetchProductionLogsByProcessCtrl = async (req, res) => {
    const { processId } = req.params;
    try {
        const isProcessExist = await prisma_1.default.production_process.findUnique({
            where: {
                id: processId,
            },
        });
        if (!isProcessExist) {
            return (0, notFoundRes_1.default)(res, "Requested process with process id is not exist.");
        }
        else {
            const fetchDailyProduction = await prisma_1.default.inhouse_production.findMany({
                where: {
                    processId: isProcessExist.id,
                },
                include: {
                    workingLabours: true,
                },
                orderBy: {
                    createdAt: "asc",
                },
            });
            return res.status(200).json(fetchDailyProduction);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later or contact to support.");
    }
};
exports.default = fetchProductionLogsByProcessCtrl;
