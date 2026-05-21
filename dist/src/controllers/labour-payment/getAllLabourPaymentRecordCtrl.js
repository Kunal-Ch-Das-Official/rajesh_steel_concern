"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../prisma"));
const getAllLabourPaymentRecordCtrl = async (req, res) => {
    const { labourId } = req.params;
    // 1. Pagination Params
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;
    // 2. Date Filter Params (from the Range Picker)
    const { startDate, endDate } = req.query;
    try {
        // Construct dynamic where clause
        const whereClause = {
            labourId,
            isRemoved: false,
        };
        // If a date range is provided, filter by the creation date or payment period
        if (startDate && endDate) {
            whereClause.createdAt = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }
        // 3. Concurrent Fetch (Data + Count)
        const [records, total] = await Promise.all([
            prisma_1.default.generate_weekly_payment.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc",
                },
            }),
            prisma_1.default.generate_weekly_payment.count({
                where: whereClause,
            }),
        ]);
        // 4. Structured Response
        res.status(200).json({
            success: true,
            data: records,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message ||
            "Unable to fetch labour data due to internal server error.");
    }
};
exports.default = getAllLabourPaymentRecordCtrl;
