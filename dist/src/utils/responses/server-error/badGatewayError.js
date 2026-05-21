"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const badGatewayError = (res, details) => {
    res.status(502).json({
        message: "Bad Gateway!",
        statusCode: 502,
        details,
    });
};
exports.default = badGatewayError;
