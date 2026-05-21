import React, { useEffect, useState } from "react";
import SignInForm from "../../../components/auth/sign-in-form/SignInForm";
import { validateEmailSyntax } from "../../../helpers/email-validator/validateEmailSyntax";
import showWarningToastQueue from "../../../helpers/show-toast-queue/showWarningToastQueue";
import { toast } from "react-toastify";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { useLocation, useNavigate } from "react-router";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import { useGoogleLogin } from "@react-oauth/google";
import type { AxiosResponse } from "axios";

const SignIn: React.FC = () => {
  const location = useLocation();
  const message = location.state?.message;
  const navigate = useNavigate();
  const [emailId, setEmailId] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isRemember, setIsRemember] = useState<boolean>(false);
  const [isStrongPassword, setIsStrongPassword] = useState<boolean>(false);
  const [isEmailNotValid, setIsEmailNotValid] = useState<boolean>(false);

  useEffect(() => {
    if (message) {
      toast.success(
        <div>
          <strong className="text-green-600">Successful!</strong>
          <p className="text-xs text-gray-800">{message}</p>
        </div>
      );

      // Clear the state so effect won't re-run
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [message, navigate, location.pathname]);

  const handleManualSignIn = async (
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
    if (!isStrongPassword) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Password is not strong, please provide a strong password.",
      ];
    }
    const isEmailSyntaxValid = validateEmailSyntax(emailId);

    if (!isEmailSyntaxValid) {
      setIsEmailNotValid(true);
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Seems email syntax is invalid. Please check the credential and try again",
      ];
    }

    if (errorMessage.hasError === true) {
      await showWarningToastQueue(errorMessage.message);
    } else {
      try {
        const reqBody = {
          emailId: emailId,
          password: password,
          isRememberMe: isRemember,
        };

        apiUrl.defaults.withCredentials = true;

        const response = await apiUrl.post(envConfig.USER_LOGIN_URL, reqBody);

        if (!response.data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-500">User is not verified</p>
            </div>
          );
        } else {
          navigate(`/portal`);
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    }
  };

  interface GoogleResponseInstance {
    code?: string;
  }

  interface BackendResponseInstance {
    status: number;
    details: string;
    message: string;
  }

  const googleResponse = async (res: GoogleResponseInstance): Promise<void> => {
    try {
      if (res.code) {
        const response: AxiosResponse<BackendResponseInstance> =
          await apiUrl.get(`${envConfig.GOOGLE_SIGNIN_URL}?code=${res.code}`, {
            withCredentials: true,
          });

        if (!response.data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-500">
                Response were not coming, Something went wrong. Please try
                again.
              </p>
            </div>
          );
        } else {
          navigate("/portal");
          toast.success(
            <div>
              <strong className="text-green-600">
                {response.data.message}
              </strong>
              <p className="text-xs text-gray-700">{response.data.details}</p>
            </div>
          );
        }
      }
    } catch (error: unknown) {
      console.log(error as Error);
      InternalErrorRes(error);
    }
  };

  //! 3. Main Google login handler.......
  const googleLogin = useGoogleLogin({
    onSuccess: googleResponse,
    onError: (errorResponse) => {
      console.error("Google Login Error:", errorResponse);
    },
    flow: "auth-code",
  });

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#d8d8d8]">
      <SignInForm
        setEmail={setEmailId}
        setPassword={setPassword}
        setIsStrongPassword={setIsStrongPassword}
        onsubmitHandler={handleManualSignIn}
        isEmailNotValid={isEmailNotValid}
        handleRemember={(event) => setIsRemember(event.target.checked)}
        handleGoogleLogin={googleLogin}
      />
    </main>
  );
};

export default SignIn;
