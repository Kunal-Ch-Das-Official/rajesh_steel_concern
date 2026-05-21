"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forbiddenRes = (res, details) => {
    res.status(403).json({
        message: "Forbidden!",
        statusCode: 403,
        details,
    });
};
exports.default = forbiddenRes;
