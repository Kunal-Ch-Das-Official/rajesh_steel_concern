import { Router } from "express";
import otpGenerateAndSendCtrl from "../../controllers/authentication/manual-register/otpGenerateAndSendCtrl";
import manualRegisterCtrl from "../../controllers/authentication/manual-register/manualRegisterCtrl";
import manualLoginCtrl from "../../controllers/authentication/manual-login/manualLoginCtrl";
import loggedInUserCtrl from "../../controllers/authentication/logged-in-user/loggedInUserCtrl";
import roleAccessVerifier from "../../middleware/role-validator/roleAccessVerifier";
import updateProfileCtrl from "../../controllers/authentication/update-profile/updateProfileCtrl";
import fileUploader from "../../middleware/multer/fileUploader";
import changePasswordCtrl from "../../controllers/authentication/update-profile/changePasswordCtrl";
import sendResetLinkCtrl from "../../controllers/authentication/forgot-password/sendResetLinkCtrl";
import resetPasswordCtrl from "../../controllers/authentication/forgot-password/resetPasswordCtrl";
import getAllRegisteredUserCtrl from "../../controllers/authentication/get-users/getAllRegisteredUserCtrl";
import getUsersCtrl from "../../controllers/authentication/get-users/getRequestedUserCtrl";
import logoutUserCtrl from "../../controllers/authentication/logout/logoutCtrl";
import deleteAccountInitCtrl from "../../controllers/authentication/delete-account/deleteAccountInitCtrl";
import removeUserCtrl from "../../controllers/authentication/delete-account/removeUserCtrl";
import googleRegistrationCtrl from "../../controllers/authentication/google-auth/googleRegistrationCtrl";
import googleLoginCtrl from "../../controllers/authentication/google-auth/googleLoginCtrl";
import checkUserNameAvailability from "../../controllers/authentication/validation/checkUserNameAvailability";
import savePushSubscriptionCtrl from "../../notification-engine/web-push/savePushSubscriptionCtrl";

const authenticationRouter = Router();

// 1. Manual Registration Initialized and OTP Sent to User
authenticationRouter.post("/send-verification-code", otpGenerateAndSendCtrl);

// 2. Verify Sent OTP and let user Register
authenticationRouter.post(
  "/otp-verification-and-registration",
  manualRegisterCtrl
);

// 3. Manual Login initiated by User
authenticationRouter.post("/login", manualLoginCtrl);

// 4. Get Logged In User Details
authenticationRouter.get(
  "/logged-in-user",
  roleAccessVerifier(
    "DIRECTOR",
    "EMPLOYEE",
    "VENDOR",
    "USER",
    "HUMAN_RESOURCE"
  ),
  loggedInUserCtrl
);

// 5. Update Logged In User Details
authenticationRouter.patch(
  "/update-profile-info",
  roleAccessVerifier(
    "EMPLOYEE",
    "DIRECTOR",
    "USER",
    "HUMAN_RESOURCE",
    "VENDOR"
  ),
  fileUploader.single("picture"),
  updateProfileCtrl
);

// 6. Change User Password
authenticationRouter.put(
  "/change-password",
  roleAccessVerifier(
    "EMPLOYEE",
    "DIRECTOR",
    "USER",
    "HUMAN_RESOURCE",
    "VENDOR"
  ),
  changePasswordCtrl
);

// 7. Forgot Password - Send Reset Link to User Email
authenticationRouter.post(
  "/forgot-password/send-reset-link",
  sendResetLinkCtrl
);

// 8. Forgot Password - Reset Password Using the Link
authenticationRouter.put(
  "/forgot-password/reset-password/:userId/:token",
  resetPasswordCtrl
);

// 9. Get All Registered Users (For Admins and HR Only)

authenticationRouter.get("/registered-users", getAllRegisteredUserCtrl);

// 10. Get Requested User Details by User ID
authenticationRouter.get("/registered-users/:userId", getUsersCtrl);

// 11. Logout User
authenticationRouter.post(
  "/logout",
  roleAccessVerifier(
    "USER",
    "DIRECTOR",
    "EMPLOYEE",
    "HUMAN_RESOURCE",
    "VENDOR"
  ),
  logoutUserCtrl
);

// 12. Delete Account Initialization and OTP Sending
authenticationRouter.post(
  "/remove-account",
  roleAccessVerifier(
    "USER",
    "DIRECTOR",
    "EMPLOYEE",
    "HUMAN_RESOURCE",
    "VENDOR"
  ),
  deleteAccountInitCtrl
);

// 13. Delete User Account (After OTP Verification)
authenticationRouter.delete("/remove-user-account", removeUserCtrl);

// 14. Google registration url
authenticationRouter.get("/google-registration", googleRegistrationCtrl);

// 15. Google Login Controller
authenticationRouter.get("/google-login", googleLoginCtrl);

authenticationRouter.get(
  "/check-username/availability",
  checkUserNameAvailability
);

authenticationRouter.post(
  "/push/subscribe",
  roleAccessVerifier(
    "DIRECTOR",
    "EMPLOYEE",
    "HUMAN_RESOURCE",
    "USER",
    "VENDOR"
  ),
  savePushSubscriptionCtrl
);

export default authenticationRouter;
