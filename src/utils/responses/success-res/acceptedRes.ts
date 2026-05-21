import { Response } from "express";

const acceptedRes = (res: Response, details: string): void => {
  res.status(202).json({
    message: "Accepted!",
    statusCode: 202,
    details,
  });
};

export default acceptedRes;
