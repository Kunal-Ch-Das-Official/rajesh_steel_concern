"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const getUsersCtrl = async (req, res) => {
    const { userId } = req.params;
    try {
        // const findUserById = await prisma.users_data.findUnique({
        //   where: {
        //     id: userId,
        //   },
        //   select: {
        //     id: true,
        //     userName: true,
        //     fullName: true,
        //     emailId: true,
        //     isEmailVerified: true,
        //     avatar: true,
        //     phoneNumber: true,
        //     phoneVerified: true,
        //     role: true,
        //     address: true,
        //     pinCode: true,
        //     city: true,
        //     state: true,
        //     country: true,
        //     createdAt: true,
        //     updatedAt: true,
        //     costings: true,
        //     approvalDecisions: true,
        //     vendorProdRef: true,
        //     notifications: true
        //   },
        // });
        const findUserById = await prisma_1.default.users_data.findUnique({
            where: { id: userId },
            include: {
                approvalDecisions: {
                    orderBy: { createdAt: "desc" },
                    include: {
                        doneBy: true,
                    },
                },
                notifications: {
                    orderBy: { createdAt: "desc" },
                },
                vendorProdRef: true,
                costings: true,
            },
        });
        if (!findUserById) {
            return (0, notFoundRes_1.default)(res, "Requested user with given credentials not found, or something went wrong");
        }
        else {
            return res.status(200).json(findUserById);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message || "Error getting requested user");
    }
};
exports.default = getUsersCtrl;
