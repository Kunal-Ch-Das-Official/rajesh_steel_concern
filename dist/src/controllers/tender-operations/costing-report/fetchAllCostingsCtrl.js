"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const fetchAllCostingsCtrl = async (req, res) => {
    const { costingId } = req.params;
    try {
        // 🔹 Pagination
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Number(req.query.limit) || 10, 50);
        const skip = (page - 1) * limit;
        const whereClause = {
            isRemoved: false,
        };
        // 🔹 Single costing fetch
        if (costingId) {
            const costing = await prisma_1.default.tender_costing.findFirst({
                where: {
                    id: costingId,
                    ...whereClause,
                },
            });
            if (!costing) {
                return (0, notFoundRes_1.default)(res, "Requested costing report was not found or does not exist.");
            }
            return res.status(200).json(costing);
        }
        // 🔹 Paginated list fetch
        const [costings, total] = await Promise.all([
            prisma_1.default.tender_costing.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc",
                },
            }),
            prisma_1.default.tender_costing.count({
                where: whereClause,
            }),
        ]);
        return res.status(200).json({
            data: costings,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = fetchAllCostingsCtrl;
