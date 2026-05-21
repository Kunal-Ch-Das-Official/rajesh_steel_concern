"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes = (res, details) => {
    res.status(400).json({
        message: "Bad Request!",
        statusCode: 400,
        details,
    });
};
exports.default = badRequestRes;
