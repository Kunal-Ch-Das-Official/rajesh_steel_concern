"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const notFoundRes = (res, details) => {
    res.status(404).json({
        message: "Not Found!",
        statusCode: 404,
        details,
    });
};
exports.default = notFoundRes;
