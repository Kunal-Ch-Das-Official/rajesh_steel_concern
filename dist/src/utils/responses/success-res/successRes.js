"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const successRes = (res, details) => {
    res.status(200).json({
        message: "Successful!",
        statusCode: 200,
        details,
    });
};
exports.default = successRes;
