import { Response } from "express";

const unauthorizedRes = (res: Response, details: string): void => {
  res.status(401).json({
    message: "Unauthorized!",
    statusCode: 401,
    details,
  });
};

export default unauthorizedRes;
