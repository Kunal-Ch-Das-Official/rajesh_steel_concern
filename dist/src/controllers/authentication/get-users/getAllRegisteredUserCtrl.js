"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const getAllRegisteredUserCtrl = async (req, res) => {
    try {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Number(req.query.limit) || 10, 50);
        const skip = (page - 1) * limit;
        const whereClause = {
            isRemoved: false,
        };
        const [users, total] = await Promise.all([
            prisma_1.default.users_data.findMany({
                where: whereClause,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc",
                },
                select: {
                    id: true,
                    userName: true,
                    fullName: true,
                    emailId: true,
                    isEmailVerified: true,
                    avatar: true,
                    phoneNumber: true,
                    phoneVerified: true,
                    role: true,
                    address: true,
                    pinCode: true,
                    city: true,
                    state: true,
                    country: true,
                    createdAt: true,
                    updatedAt: true,
                    isRemoved: true,
                    isActive: true,
                    directorResponse: true,
                },
            }),
            prisma_1.default.users_data.count({
                where: whereClause,
            }),
        ]);
        res.status(200).json({
            data: users,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message || "Error getting all registered users");
    }
};
exports.default = getAllRegisteredUserCtrl;
