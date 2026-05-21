"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const unprocessableRes = (res, details) => {
    res.status(422).json({
        message: "Unprocessable!",
        statusCode: 422,
        details,
    });
};
exports.default = unprocessableRes;
