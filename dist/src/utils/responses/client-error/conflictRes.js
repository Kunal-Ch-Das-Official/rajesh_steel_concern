"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const conflictRes = (res, details) => {
    res.status(409).json({
        message: "Conflict!",
        statusCode: 409,
        details,
    });
};
exports.default = conflictRes;
