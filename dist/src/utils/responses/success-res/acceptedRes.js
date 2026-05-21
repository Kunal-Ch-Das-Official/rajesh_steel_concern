"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const acceptedRes = (res, details) => {
    res.status(202).json({
        message: "Accepted!",
        statusCode: 202,
        details,
    });
};
exports.default = acceptedRes;
