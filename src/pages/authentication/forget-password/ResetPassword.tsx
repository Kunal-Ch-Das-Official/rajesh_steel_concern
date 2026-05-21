import React, { useState } from "react";
import ResetPasswordForm from "../../../components/auth/reset-password/ResetPasswordForm";
import showWarningToastQueue from "../../../helpers/show-toast-queue/showWarningToastQueue";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { userId, token } = useParams<{
    userId: string;
    token: string;
  }>();
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isTermsTrue, setIsTermsTrue] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<boolean>(false);
  const [isStrongPassword, setIsStrongPassword] = useState<boolean>(false);

  const handleResetPassword = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const errorMessage = {
      hasError: false,
      message: [],
    } as {
      hasError: boolean;
      message: string[];
    };

    // 1. Strong password error
    if (!isStrongPassword) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Password is not strong, please provide a strong password.",
      ];
    }

    // 2. Password and confirm password not match
    if (password !== confirmPassword) {
      setPasswordError(true);
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Password and confirm password does not not match.",
      ];
    }

    // 3. Terms and conditions not check
    if (!isTermsTrue) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Please read and check the terms and conditions.",
      ];
    }

    if (errorMessage.hasError === true) {
      await showWarningToastQueue(errorMessage.message);
    } else {
      try {
        const reqBody = {
          newPassword: password,
          confirmPassword: confirmPassword,
        };

        const response = await apiUrl.put(
          `${envConfig.RESET_FORGOTTEN_PASSWORD}/${userId}/${token}`,
          reqBody
        );

        if (!response.data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-500">
                Something went wrong, Please try again later.
              </p>
            </div>
          );
        } else {
          navigate("/sign-in", {
            state: {
              message: "Your password has been updated successfully!",
            },
          });
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    }
  };

  //    const handleResetPassword = async (
  //   event: React.FormEvent<HTMLFormElement>
  // ) => {
  //   event.preventDefault();

  //   if (isTermsTrue === false) {
  //     setIsTermsChecked(false);
  //     return;
  //   } else {
  //     setIsTermsChecked(true);
  //   }

  //   if (password !== confirmPassword) {
  //     setPasswordError(true);
  //     return;
  //   }

  //   try {
  //     setLoading(true);
  //     const response = await toast.promise(
  //       axios.put(
  //         `${envConfig.resetPasswordUrl}/${admin_user_id}/${token}`,
  //         {
  //           newPassword: password,
  //           confirmPassword: confirmPassword,
  //         },
  //         { withCredentials: true }
  //       ),
  //       {
  //         pending: "Changing password...",
  //         success: {
  //           render() {
  //             return (
  //               <div>
  //                 <strong className="text-green-600">Successful!</strong>
  //                 <p className="text-xs text-gray-500">
  //                   Your password has been changed successfully.
  //                   <br />
  //                   You can now log in with your new password.
  //                 </p>
  //               </div>
  //             );
  //           },
  //         },
  //         error: {
  //           render() {
  //             return (
  //               <div>
  //                 <strong className="text-rose-600">Failed!</strong>
  //                 <p className="text-xs text-gray-500">
  //                   We couldn't change your password.
  //                   <br />
  //                   Please check your credentials and try again.
  //                 </p>
  //               </div>
  //             );
  //           },
  //         },
  //       }
  //     );

  //     if (response.status === 200) {
  //       playSound(successNotificationSound);
  //     }
  //   } catch (error) {
  //     playSound(failedNotificationSound);
  //     throw new Error(`Failed to reset password: ${error}`);
  //   } finally {
  //     setLoading(false);
  //     navigate("/sign-in");
  //   }
  // };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#d8d8d8]">
      <ResetPasswordForm
        setTermsTrue={setIsTermsTrue}
        passwordError={passwordError}
        setPassword={setPassword}
        setIsStrongPassword={setIsStrongPassword}
        setConfirmPassword={setConfirmPassword}
        handleResetPassword={handleResetPassword}
      />
    </main>
  );
};

export default ResetPassword;
