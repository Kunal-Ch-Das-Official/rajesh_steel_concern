import { Response } from "express";

const notFoundRes = (res: Response, details: string): void => {
  res.status(404).json({
    message: "Not Found!",
    statusCode: 404,
    details,
  });
};

export default notFoundRes;
