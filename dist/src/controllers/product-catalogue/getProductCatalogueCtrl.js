"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const getProductCatalogueCtrl = async (req, res) => {
    const { itemId } = req.params;
    try {
        const whereClause = {
            isRemoved: false,
        };
        /* =======================
           🔹 FETCH SINGLE ITEM
        ======================== */
        if (itemId) {
            const item = await prisma_1.default.product_catalogue.findUnique({
                where: {
                    id: itemId,
                    ...whereClause,
                },
                include: {
                    currentStockRef: {
                        include: {
                            activityHistory: true,
                        },
                    },
                },
            });
            if (!item) {
                return (0, notFoundRes_1.default)(res, "Requested produced item was not found, please try again later.");
            }
            res.status(200).json(item);
            return;
        }
        /* =======================
           🔹 PAGINATED LIST
        ======================== */
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Number(req.query.limit) || 10, 50);
        const skip = (page - 1) * limit;
        const [listedProducts, total] = await Promise.all([
            prisma_1.default.product_catalogue.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc",
                },
            }),
            prisma_1.default.product_catalogue.count({
                where: whereClause,
            }),
        ]);
        res.status(200).json({
            data: listedProducts,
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
            "Something went wrong, please try again later.");
    }
};
exports.default = getProductCatalogueCtrl;
