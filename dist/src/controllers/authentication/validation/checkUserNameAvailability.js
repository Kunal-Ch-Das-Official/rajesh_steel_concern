"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const checkUserNameAvailability = async (req, res) => {
    const { username } = req.query;
    try {
        const userNameString = Array.isArray(username) ? username[0] : username;
        if (typeof userNameString !== "string") {
            return (0, notFoundRes_1.default)(res, "Invalid lprId provided.");
        }
        if (!username) {
            return res.json({ available: false });
        }
        const user = await prisma_1.default.users_data.findUnique({
            where: { userName: userNameString },
        });
        return res.json({ available: !user });
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message || "Something went wrong, Please try again.");
    }
};
exports.default = checkUserNameAvailability;
