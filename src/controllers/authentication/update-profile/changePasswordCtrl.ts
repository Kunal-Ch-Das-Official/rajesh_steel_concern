import { Request, Response } from "express";
import authRequireRes from "../../../utils/responses/client-error/authRequiredRes";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import customSalting from "../../../utils/custom-salting/customSalting";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import successRes from "../../../utils/responses/success-res/successRes";
const changePasswordCtrl = async (req: Request, res: Response): Promise<void> => {
  const { newPassword, confirmPassword } = req.body;

  if (!req.currentUser) {
    return authRequireRes(
      res,
      "Request is invalid, requested user not authenticated."
    );
  }

  if (!newPassword || !confirmPassword) {
    return badRequestRes(
      res,
      "New password and confirmation password are required."
    );
  }

  if (newPassword !== confirmPassword) {
    return badRequestRes(
      res,
      "New password and confirmation password do not match."
    );
  }

  const findRequestedUser = await prisma.users_data.findUnique({
    where: { id: req.currentUser.id },
  });

  if (!findRequestedUser) {
    return authRequireRes(
      res,
      "Requested user not found, authentication invalid."
    );
  }

  const saltedPassword = await customSalting(newPassword);
  const updatePassword = await prisma.users_data.update({
    where: { id: findRequestedUser.id },
    data: {
      password: saltedPassword,
    },
  });

  if (!updatePassword) {
    return notImplementedError(
      res,
      "Failed to update the password, please try again later."
    );
  } else {
    return successRes(res, "Password updated successfully.");
  }
};


export default changePasswordCtrl