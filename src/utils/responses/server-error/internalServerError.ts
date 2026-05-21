import { Response } from "express";

const internalServerError = (res: Response, details: string): void => {
  res.status(500).json({
    message: "Internal Server Error!",
    statusCode: 500,
    details,
  });
};

export default internalServerError;
