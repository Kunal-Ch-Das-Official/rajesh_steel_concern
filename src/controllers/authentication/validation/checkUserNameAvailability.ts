import { Request, Response } from "express";
import prisma from "../../../prisma";
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import internalServerError from "../../../utils/responses/server-error/internalServerError";

const checkUserNameAvailability = async (req: Request, res: Response): Promise<void> => {
  const { username } = req.query;

  try {
    const userNameString = Array.isArray(username) ? username[0] : username;
    if (typeof userNameString !== "string") {
      return notFoundRes(res, "Invalid lprId provided.");
    }

    if (!username) {
      return <any>res.json({ available: false });
    }

    const user = await prisma.users_data.findUnique({
      where: { userName: userNameString },
    });

    return <any>res.json({ available: !user });
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error).message || "Something went wrong, Please try again."
    );
  }
};

export default checkUserNameAvailability;
