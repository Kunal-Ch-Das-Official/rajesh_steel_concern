"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const otpGenerateAndSendCtrl_1 = __importDefault(require("../../controllers/authentication/manual-register/otpGenerateAndSendCtrl"));
const manualRegisterCtrl_1 = __importDefault(require("../../controllers/authentication/manual-register/manualRegisterCtrl"));
const manualLoginCtrl_1 = __importDefault(require("../../controllers/authentication/manual-login/manualLoginCtrl"));
const loggedInUserCtrl_1 = __importDefault(require("../../controllers/authentication/logged-in-user/loggedInUserCtrl"));
const roleAccessVerifier_1 = __importDefault(require("../../middleware/role-validator/roleAccessVerifier"));
const updateProfileCtrl_1 = __importDefault(require("../../controllers/authentication/update-profile/updateProfileCtrl"));
const fileUploader_1 = __importDefault(require("../../middleware/multer/fileUploader"));
const changePasswordCtrl_1 = __importDefault(require("../../controllers/authentication/update-profile/changePasswordCtrl"));
const sendResetLinkCtrl_1 = __importDefault(require("../../controllers/authentication/forgot-password/sendResetLinkCtrl"));
const resetPasswordCtrl_1 = __importDefault(require("../../controllers/authentication/forgot-password/resetPasswordCtrl"));
const getAllRegisteredUserCtrl_1 = __importDefault(require("../../controllers/authentication/get-users/getAllRegisteredUserCtrl"));
const getRequestedUserCtrl_1 = __importDefault(require("../../controllers/authentication/get-users/getRequestedUserCtrl"));
const logoutCtrl_1 = __importDefault(require("../../controllers/authentication/logout/logoutCtrl"));
const deleteAccountInitCtrl_1 = __importDefault(require("../../controllers/authentication/delete-account/deleteAccountInitCtrl"));
const removeUserCtrl_1 = __importDefault(require("../../controllers/authentication/delete-account/removeUserCtrl"));
const googleRegistrationCtrl_1 = __importDefault(require("../../controllers/authentication/google-auth/googleRegistrationCtrl"));
const googleLoginCtrl_1 = __importDefault(require("../../controllers/authentication/google-auth/googleLoginCtrl"));
const checkUserNameAvailability_1 = __importDefault(require("../../controllers/authentication/validation/checkUserNameAvailability"));
const savePushSubscriptionCtrl_1 = __importDefault(require("../../notification-engine/web-push/savePushSubscriptionCtrl"));
const authenticationRouter = (0, express_1.Router)();
// 1. Manual Registration Initialized and OTP Sent to User
authenticationRouter.post("/send-verification-code", otpGenerateAndSendCtrl_1.default);
// 2. Verify Sent OTP and let user Register
authenticationRouter.post("/otp-verification-and-registration", manualRegisterCtrl_1.default);
// 3. Manual Login initiated by User
authenticationRouter.post("/login", manualLoginCtrl_1.default);
// 4. Get Logged In User Details
authenticationRouter.get("/logged-in-user", (0, roleAccessVerifier_1.default)("DIRECTOR", "EMPLOYEE", "VENDOR", "USER", "HUMAN_RESOURCE"), loggedInUserCtrl_1.default);
// 5. Update Logged In User Details
authenticationRouter.patch("/update-profile-info", (0, roleAccessVerifier_1.default)("EMPLOYEE", "DIRECTOR", "USER", "HUMAN_RESOURCE", "VENDOR"), fileUploader_1.default.single("picture"), updateProfileCtrl_1.default);
// 6. Change User Password
authenticationRouter.put("/change-password", (0, roleAccessVerifier_1.default)("EMPLOYEE", "DIRECTOR", "USER", "HUMAN_RESOURCE", "VENDOR"), changePasswordCtrl_1.default);
// 7. Forgot Password - Send Reset Link to User Email
authenticationRouter.post("/forgot-password/send-reset-link", sendResetLinkCtrl_1.default);
// 8. Forgot Password - Reset Password Using the Link
authenticationRouter.put("/forgot-password/reset-password/:userId/:token", resetPasswordCtrl_1.default);
// 9. Get All Registered Users (For Admins and HR Only)
authenticationRouter.get("/registered-users", getAllRegisteredUserCtrl_1.default);
// 10. Get Requested User Details by User ID
authenticationRouter.get("/registered-users/:userId", getRequestedUserCtrl_1.default);
// 11. Logout User
authenticationRouter.post("/logout", (0, roleAccessVerifier_1.default)("USER", "DIRECTOR", "EMPLOYEE", "HUMAN_RESOURCE", "VENDOR"), logoutCtrl_1.default);
// 12. Delete Account Initialization and OTP Sending
authenticationRouter.post("/remove-account", (0, roleAccessVerifier_1.default)("USER", "DIRECTOR", "EMPLOYEE", "HUMAN_RESOURCE", "VENDOR"), deleteAccountInitCtrl_1.default);
// 13. Delete User Account (After OTP Verification)
authenticationRouter.delete("/remove-user-account", removeUserCtrl_1.default);
// 14. Google registration url
authenticationRouter.get("/google-registration", googleRegistrationCtrl_1.default);
// 15. Google Login Controller
authenticationRouter.get("/google-login", googleLoginCtrl_1.default);
authenticationRouter.get("/check-username/availability", checkUserNameAvailability_1.default);
authenticationRouter.post("/push/subscribe", (0, roleAccessVerifier_1.default)("DIRECTOR", "EMPLOYEE", "HUMAN_RESOURCE", "USER", "VENDOR"), savePushSubscriptionCtrl_1.default);
exports.default = authenticationRouter;
