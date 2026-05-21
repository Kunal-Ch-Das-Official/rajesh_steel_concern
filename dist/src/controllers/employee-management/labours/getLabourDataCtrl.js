"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const getLabourDataCtrl = async (req, res) => {
    try {
        const { labourId } = req.params;
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Number(req.query.limit) || 10, 50);
        const skip = (page - 1) * limit;
        /* -------------------------------- SINGLE LABOUR ------------------------------- */
        if (labourId) {
            const labour = await prisma_1.default.labour_details.findFirst({
                where: {
                    id: labourId,
                    isRemoved: false,
                },
                include: {
                    productions: {
                        include: {
                            production: true,
                        },
                        orderBy: {
                            dateOfWork: "asc",
                        },
                    },
                    payment: true,
                },
            });
            if (!labour) {
                return (0, notFoundRes_1.default)(res, "Requested labour details were not found.");
            }
            res.status(200).json(labour);
            return;
        }
        /* -------------------------------- ALL LABOURS -------------------------------- */
        const whereClause = {
            isRemoved: false,
        };
        const [labourDetails, total] = await Promise.all([
            prisma_1.default.labour_details.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc",
                },
            }),
            prisma_1.default.labour_details.count({
                where: whereClause,
            }),
        ]);
        res.status(200).json({
            data: labourDetails,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error instanceof Error
            ? error.message
            : "Unable to fetch labour details.");
    }
};
exports.default = getLabourDataCtrl;
