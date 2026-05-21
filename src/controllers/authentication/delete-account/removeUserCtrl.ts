import { Request, Response } from "express";
import badRequestRes from "../../../utils/responses/client-error/badRequestRes";
import redis from "../../../redis/redisClient";
import { removeAccountOTPKey } from "../../../redis/redisCacheKeys";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import successRes from "../../../utils/responses/success-res/successRes";

const removeUserCtrl = async (req: Request, res: Response): Promise<void> => {
  const { oneTimePassword } = req.body;

  if (!oneTimePassword) {
    return badRequestRes(
      res,
      "OTP is missing in the request body. Please provide the OTP to proceed with account deletion."
    );
  } else {
    const getOTPInRedis = await redis.get(
      `${removeAccountOTPKey}:${oneTimePassword}`
    );

    if (!getOTPInRedis) {
      return badRequestRes(
        res,
        "The provided OTP is invalid or has expired. Please request a new OTP to proceed with account deletion."
      );
    } else {
      const otpDetails = JSON.parse(getOTPInRedis);

      const removeUserAccount = await prisma.users_data.delete({
        where: {
          id: otpDetails.userId,
        },
      });

      if (!removeUserAccount) {
        return badRequestRes(
          res,
          "Failed to delete the user account. Please try again later."
        );
      } else {
        // ✅ Optionally, you might want to remove the OTP from Redis after successful deletion
        await redis.del(`${removeAccountOTPKey}:${oneTimePassword}`);

        return successRes(res, "User account deleted successfully.");
      }
    }
  }
};

export default removeUserCtrl;
