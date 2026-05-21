import { Request, Response, NextFunction } from "express";

// Define a custom error interface
interface CustomError extends Error {
  statusCode?: number;
}

// Global error handler middleware
const globalErrorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error("🔥 Error:", err.message);

  const statusCode = err.statusCode || 500; // Default to 500 if not provided

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack:
      process.env.NODE_ENV === "production"
        ? "Internal server error, please try again later."
        : err.stack, // Hide stack trace in production
  });
};

export default globalErrorHandler;