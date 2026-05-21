"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const unauthorizedRes = (res, details) => {
    res.status(401).json({
        message: "Unauthorized!",
        statusCode: 401,
        details,
    });
};
exports.default = unauthorizedRes;
