import { Response } from "express";

const authRequireRes = (res: Response, details: string): void => {
  res.status(401).json({
    message: "Authentication Required!",
    statusCode: 401,
    details,
  });
};

export default authRequireRes;
