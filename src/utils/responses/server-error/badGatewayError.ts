import { Response } from "express";

const badGatewayError = (res: Response, details: string): void => {
  res.status(502).json({
    message: "Bad Gateway!",
    statusCode: 502,
    details,
  });
};

export default badGatewayError;
