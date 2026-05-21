"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const unauthorizedRes_1 = __importDefault(require("../../../utils/responses/client-error/unauthorizedRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const cloudUploader_1 = __importDefault(require("../../../helper/asset-handler/cloudUploader"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const cloudDestroyer_1 = __importDefault(require("../../../helper/asset-handler/cloudDestroyer"));
const updateProfileCtrl = async (req, res) => {
    const { currentUser } = req;
    const { fullName, address, pinCode, city, state, country } = req.body;
    const file = req.file; // Extracting uploaded file from request
    const profileAvatarBuffer = file ? file.buffer : null;
    try {
        if (!currentUser) {
            return (0, unauthorizedRes_1.default)(res, "Unauthorized access - No user logged in");
        }
        else {
            // Find Existing user details in DB
            const findExistingUser = await prisma_1.default.users_data.findUnique({
                where: {
                    id: currentUser.id,
                },
            });
            if (!findExistingUser) {
                return (0, notFoundRes_1.default)(res, "Requested user does not exist, Or something went wrong");
            }
            else {
                let avatarDetails = {
                    url: findExistingUser === null || findExistingUser === void 0 ? void 0 : findExistingUser.avatar,
                    publicId: findExistingUser.avatarPublicId,
                };
                if (profileAvatarBuffer) {
                    findExistingUser &&
                        (await (0, cloudDestroyer_1.default)(findExistingUser.avatarPublicId));
                    const uploadAsset = await (0, cloudUploader_1.default)(file, "user-profile-avatars");
                    if (!uploadAsset) {
                        return (0, notImplementedError_1.default)(res, "Profile avatar upload failed, Please try again");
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
                const updateUserProfile = await prisma_1.default.users_data.update({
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
                    return (0, notImplementedError_1.default)(res, "Failed to update user profile, Please try again");
                }
                else {
                    res.status(200).json({
                        success: true,
                        message: "User profile updated successfully",
                        data: updateUserProfile,
                    });
                }
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message);
    }
};
exports.default = updateProfileCtrl;
