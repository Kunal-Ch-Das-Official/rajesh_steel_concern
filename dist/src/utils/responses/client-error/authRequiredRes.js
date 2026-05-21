"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const authRequireRes = (res, details) => {
    res.status(401).json({
        message: "Authentication Required!",
        statusCode: 401,
        details,
    });
};
exports.default = authRequireRes;
