import { Response } from "express";

const createdRes = (res: Response, details: string): void => {
  res.status(201).json({
    message: "Successfully Created!",
    statusCode: 201,
    details,
  });
};

export default createdRes;
