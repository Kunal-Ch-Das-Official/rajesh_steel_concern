import React, { useState } from "react";
import ForgetPasswordForm from "../../../components/auth/forget-password-form/ForgetPasswordForm";
import { validateEmailSyntax } from "../../../helpers/email-validator/validateEmailSyntax";
import showWarningToastQueue from "../../../helpers/show-toast-queue/showWarningToastQueue";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import Notice from "../../../utils/ui/modals/Notice";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";

const ForgetPassword: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [isEmailNotValid, setIsEmailNotValid] = useState<boolean>(false);
  const [isTermsChecked, setIsTermsChecked] = useState<boolean>(false);
  const [popupMount, setPopUpMount] = useState<boolean>(false);
  const handleSendResetLink = async (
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
    const isEmailSyntaxValid = validateEmailSyntax(email);

    if (!isEmailSyntaxValid) {
      setIsEmailNotValid(true);
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Seems email syntax is invalid. Please check the credential and try again",
      ];
    }

    if (!isTermsChecked) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Please check the terms and conditions",
      ];
    }

    if (errorMessage.hasError === true) {
      await showWarningToastQueue(errorMessage.message);
    } else {
      try {
        const response = await apiUrl.post(envConfig.SEND_RESET_PASSWORD_LINK, {
          emailId: email,
        });

        if (!response.data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-800">User is not verified</p>
            </div>
          );
        } else {
          setPopUpMount(true);
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      } finally {
        (event.target as HTMLFormElement).reset();
      }
    }
  };
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#d8d8d8]">
      <ForgetPasswordForm
        setEmail={setEmail}
        isEmailNotValid={isEmailNotValid}
        handleSendLink={handleSendResetLink}
        setTermsTrue={setIsTermsChecked}
      />

      {popupMount && (
        <Notice
          popupTitle="Password Reset Link Sended!"
          popupDetails="Password reset link has been sended to your provided email id.
           Reset your password from there."
          mountUnmount={popupMount}
          setMountUnmount={() => {
            setPopUpMount(false);
          }}
          closeBtnColor="bg-white border-green-500 border rounded-lg text-green-500 hover:text-white hover:bg-green-500 cursor-pointer"
          closeBtnText="Okay"
        />
      )}
    </main>
  );
};

export default ForgetPassword;
