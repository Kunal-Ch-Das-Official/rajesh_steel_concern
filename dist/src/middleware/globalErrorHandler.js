"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Global error handler middleware
const globalErrorHandler = (err, req, res, next) => {
    console.error("🔥 Error:", err.message);
    const statusCode = err.statusCode || 500; // Default to 500 if not provided
    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error",
        stack: process.env.NODE_ENV === "production"
            ? "Internal server error, please try again later."
            : err.stack, // Hide stack trace in production
    });
};
exports.default = globalErrorHandler;
