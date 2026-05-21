import { Response } from "express";

const conflictRes = (res: Response, details: string): void => {
  res.status(409).json({
    message: "Conflict!",
    statusCode: 409,
    details,
  });
};

export default conflictRes;
