import { Response } from "express";

const forbiddenRes = (res: Response, details: string): void => {
  res.status(403).json({
    message: "Forbidden!",
    statusCode: 403,
    details,
  });
};

export default forbiddenRes;
