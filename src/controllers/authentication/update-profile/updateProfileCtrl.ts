import { Request, Response } from "express";
import { TypeFile } from "../../../types/type-files/TypeFiles";
import internalServerError from "../../../utils/responses/server-error/internalServerError";
import unauthorizedRes from "../../../utils/responses/client-error/unauthorizedRes";
import prisma from "../../../prisma";

// or if your prisma client file is inside src/prisma/client.ts
import notFoundRes from "../../../utils/responses/client-error/notFoundRes";
import cloudUploader from "../../../helper/asset-handler/cloudUploader";
import notImplementedError from "../../../utils/responses/server-error/notImplementedError";
import cloudDestroyer from "../../../helper/asset-handler/cloudDestroyer";

const updateProfileCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { currentUser } = req;
  const { fullName, address, pinCode, city, state, country } = req.body;
  const file = req.file as TypeFile; // Extracting uploaded file from request
  const profileAvatarBuffer = file ? file.buffer : null;

  try {
    if (!currentUser) {
      return unauthorizedRes(res, "Unauthorized access - No user logged in");
    } else {
      // Find Existing user details in DB
      const findExistingUser = await prisma.users_data.findUnique({
        where: {
          id: currentUser.id,
        },
      });

      if (!findExistingUser) {
        return notFoundRes(
          res,
          "Requested user does not exist, Or something went wrong"
        );
      } else {
        let avatarDetails = {
          url: findExistingUser?.avatar,
          publicId: findExistingUser.avatarPublicId,
        };

        if (profileAvatarBuffer) {
          findExistingUser &&
            (await cloudDestroyer(findExistingUser.avatarPublicId as string));
          const uploadAsset = await cloudUploader(file, "user-profile-avatars");

          if (!uploadAsset) {
            return notImplementedError(
              res,
              "Profile avatar upload failed, Please try again"
            );
          }

          const { accessUrl, publicId } = uploadAsset;
          avatarDetails.url = accessUrl;
          avatarDetails.publicId = publicId;
        }

        const updatedFullName = !fullName
          ? findExistingUser.fullName
          : fullName;
        const updatedAddress = !address ? findExistingUser.address : address;
        const updatedPinCode = !pinCode ? findExistingUser.pinCode : pinCode;
        const updatedCity = !city ? findExistingUser.city : city;
        const updatedState = !state ? findExistingUser.state : state;
        const updatedCountry = !country ? findExistingUser.country : country;

        const updateUserProfile = await prisma.users_data.update({
          where: {
            id: findExistingUser.id,
          },
          data: {
            fullName: updatedFullName,
            address: updatedAddress,
            pinCode: updatedPinCode,
            city: updatedCity,
            state: updatedState,
            country: updatedCountry,
            avatar: avatarDetails.url,
            avatarPublicId: avatarDetails.publicId,
            updatedAt: new Date(),
          },
        });

        if (!updateUserProfile) {
          return notImplementedError(
            res,
            "Failed to update user profile, Please try again"
          );
        } else {
          res.status(200).json({
            success: true,
            message: "User profile updated successfully",
            data: updateUserProfile,
          });
        }
      }
    }
  } catch (error: unknown) {
    return internalServerError(res, (error as Error).message);
  }
};

export default updateProfileCtrl;
