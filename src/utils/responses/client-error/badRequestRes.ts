import { Response } from "express";

const badRequestRes = (res: Response, details: string): void => {
  res.status(400).json({
    message: "Bad Request!",
    statusCode: 400,
    details,
  });
};

export default badRequestRes;
