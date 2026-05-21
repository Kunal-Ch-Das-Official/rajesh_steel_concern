import { Response } from "express";

const notImplementedError = (res: Response, details: string): void => {
  res.status(501).json({
    message: "Not Implemented Error!",
    statusCode: 501,
    details,
  });
};

export default notImplementedError;
