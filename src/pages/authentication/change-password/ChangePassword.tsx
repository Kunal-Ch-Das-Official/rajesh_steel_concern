import React, { useState } from "react";
import ChangePasswordForm from "../../../components/auth/change-password-form/ChangePasswordForm";
import showWarningToastQueue from "../../../helpers/show-toast-queue/showWarningToastQueue";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const ChangePassword: React.FC = () => {
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isStrongPassword, setIsStrongPassword] = useState<boolean>(false);

  const [isTermsTrue, setIsTermsTrue] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<boolean>(false);

  const handleChangePassword = async (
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
          `${envConfig.CHANGE_PASSWORD_URL}`,
          reqBody,
          { withCredentials: true }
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
          toast.success(
            <div>
              <strong className="text-green-600">Successful!</strong>
              <p className="text-xs text-gray-500">
                Password has been changed successfully.
              </p>
            </div>
          );
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    }
  };

  const pageMetaData = [
    {
      pageName: "Settings",
      pageUrl: "/account-settings",
    },
    {
      pageName: "Change password",
      pageUrl: "/change-password",
    },
  ];
  return (
    <main>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="" />

      <div className="pt-2">
        <ChangePasswordForm
          setTermsTrue={setIsTermsTrue}
          passwordError={passwordError}
          setPassword={setPassword}
          setConfirmPassword={setConfirmPassword}
          setIsStrongPassword={setIsStrongPassword}
          handleResetPassword={handleChangePassword}
        />
      </div>
    </main>
  );
};

export default ChangePassword;
