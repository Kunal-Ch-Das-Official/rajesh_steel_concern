"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const envConfig_1 = __importDefault(require("../../config/envConfig"));
const authRequiredRes_1 = __importDefault(require("../../utils/responses/client-error/authRequiredRes"));
const forbiddenRes_1 = __importDefault(require("../../utils/responses/client-error/forbiddenRes"));
const unauthorizedRes_1 = __importDefault(require("../../utils/responses/client-error/unauthorizedRes"));
const cookieOptions_1 = require("../../utils/cookies/cookieOptions");
const prisma_1 = __importDefault(require("../../prisma"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const roleAccessVerifier = (...allowedRoles) => {
    return async (req, res, next) => {
        var _a;
        const token = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.access_token;
        // 1️⃣ Token missing
        if (!token)
            return (0, authRequiredRes_1.default)(res, "Authentication token is missing.");
        try {
            // 2️⃣ Verify token
            const decoded = jsonwebtoken_1.default.verify(token, envConfig_1.default.JWT_SECRET);
            if (!(decoded === null || decoded === void 0 ? void 0 : decoded.userId) || !(decoded === null || decoded === void 0 ? void 0 : decoded.userRole)) {
                return (0, authRequiredRes_1.default)(res, "Invalid access token. Or if expired, please login again.");
            }
            // 3️⃣ Role not permitted
            if (!allowedRoles.includes(decoded.userRole)) {
                return (0, forbiddenRes_1.default)(res, "You do not have permission to access this resource.");
            }
            // 4️⃣ Find user by ID and role
            const user = await prisma_1.default.users_data.findFirst({
                where: { id: decoded.userId, role: decoded.userRole },
            });
            if (!user) {
                res.clearCookie("access_token", cookieOptions_1.forgotCookieOptions || cookieOptions_1.rememberCookieOptions);
                return (0, unauthorizedRes_1.default)(res, "You are not authorized to access this resource.");
            }
            if (user.isActive === false) {
                res.clearCookie("access_token", cookieOptions_1.forgotCookieOptions || cookieOptions_1.rememberCookieOptions);
                return (0, badRequestRes_1.default)(res, "You are not authorized to access this resource.");
            }
            // 5️⃣ Attach user to request
            req.currentUser = user;
            next();
        }
        catch (error) {
            // 6️⃣ Handle JWT errors
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                res.clearCookie("access_token", cookieOptions_1.forgotCookieOptions || cookieOptions_1.rememberCookieOptions);
                return (0, unauthorizedRes_1.default)(res, "Session expired. Please log in again.");
            }
            if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                res.clearCookie("access_token", cookieOptions_1.forgotCookieOptions || cookieOptions_1.rememberCookieOptions);
                return (0, authRequiredRes_1.default)(res, "Invalid authentication token.");
            }
            console.error("Authorization error:", error);
            return res.status(500).json({ message: "Internal server error." });
        }
    };
};
exports.default = roleAccessVerifier;
