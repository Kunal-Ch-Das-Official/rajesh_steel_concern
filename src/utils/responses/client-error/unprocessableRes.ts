import { Response } from "express";

const unprocessableRes = (res: Response, details: string): void => {
  res.status(422).json({
    message: "Unprocessable!",
    statusCode: 422,
    details,
  });
};

export default unprocessableRes;
