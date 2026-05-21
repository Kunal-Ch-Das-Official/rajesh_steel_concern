"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError = (res, details) => {
    res.status(500).json({
        message: "Internal Server Error!",
        statusCode: 500,
        details,
    });
};
exports.default = internalServerError;
