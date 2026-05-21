"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const createdRes = (res, details) => {
    res.status(201).json({
        message: "Successfully Created!",
        statusCode: 201,
        details,
    });
};
exports.default = createdRes;
