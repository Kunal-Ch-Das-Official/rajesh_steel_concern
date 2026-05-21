"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const notImplementedError = (res, details) => {
    res.status(501).json({
        message: "Not Implemented Error!",
        statusCode: 501,
        details,
    });
};
exports.default = notImplementedError;
