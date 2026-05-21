import { Response } from "express";

const successRes = (res: Response, details: string): void => {
  res.status(200).json({
    message: "Successful!",
    statusCode: 200,
    details,
  });
};

export default successRes;
