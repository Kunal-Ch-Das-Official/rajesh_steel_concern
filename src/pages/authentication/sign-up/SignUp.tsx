import React, { useRef, useState } from "react";
import SignUpForm from "../../../components/auth/sign-up-form/SignUpForm";
import { validateEmailSyntax } from "../../../helpers/email-validator/validateEmailSyntax";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import showWarningToastQueue from "../../../helpers/show-toast-queue/showWarningToastQueue";
import { useNavigate } from "react-router";
import { useSignUpDataStore } from "../../../../store/useSignUpDataStore";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import { useGoogleLogin } from "@react-oauth/google";
import type { AxiosResponse } from "axios";

const SignUp: React.FC = () => {
  const {
    setUserNameGlobal,
    setFullNameGlobal,
    setEmailIdGlobal,
    setPasswordGlobal,
    setConfirmPasswordGlobal,
  } = useSignUpDataStore();
  const registerFormRef = useRef(null);
  const navigate = useNavigate();

  // 1. User Name State ------
  const [userName, setUserName] = useState<string>("");
  const [isUserNameAvailable, setIsUserNameAvailable] =
    useState<boolean>(false);

  // 2. Full Name State ------
  const [fullName, setFullName] = useState<string>("");

  // 3. Email Address State ------
  const [emailAddress, setEmailAddress] = useState<string>("");
  const [isEmailNotValid, setIsEmailNotValid] = useState<boolean>(false);

  //  4. Password State -----
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isPasswordNotValid, setIsPasswordNotValid] = useState<boolean>(false);
  const [isStrongPassword, setIsStrongPassword] = useState<boolean>(false);

  // 5. Terms and condition state ------
  const [isTermsAndConditionCheck, setIsTermsAndConditionCheck] =
    useState<boolean>(false);
  const [termsNotCheckError, setTermsNotCheckError] = useState<boolean>(false);

  // Sign up handler
  const handleManualSignup = async (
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

    // Reset all errors before validating
    setIsEmailNotValid(false);
    setIsPasswordNotValid(false);
    setTermsNotCheckError(false);

    // 1. Username available?
    if (!isUserNameAvailable) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "The given user name is already taken.",
      ];
    }

    // 2. Full name must not be empty
    if (fullName.trim().length < 1) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Seems Name field is missing. Full name is require to proceed.",
      ];
    }

    // 3. Email syntax validation
    const isEmailSyntaxValid = validateEmailSyntax(emailAddress);

    if (!isEmailSyntaxValid.ok) {
      setIsEmailNotValid(true);
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Seems email id syntax is invalid.",
      ];
    }

    // 4. Passwords match?
    if (password !== confirmPassword) {
      setIsPasswordNotValid(true);
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Seems email id syntax is invalid.",
      ];
    }

    // 5. Strong password?
    if (!isStrongPassword) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Given password is weak, provide a strong password.",
      ];
    }

    // 6. Terms accepted?
    if (!isTermsAndConditionCheck) {
      setTermsNotCheckError(true);
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Please check the terms and condition to proceed.",
      ];
    }

    if (userName.length > 12) {
      errorMessage.hasError = true;
      errorMessage.message = [
        ...errorMessage.message,
        "Provided user name is too long. It should be within 12 word.",
      ];
    }

    // If any error → stop
    if (errorMessage.hasError === true) {
      // Display error message
      await showWarningToastQueue(errorMessage.message);

      return;
    } else {
      // -------------------------
      // 🚀 ALL VALID → Submit Now
      // -------------------------
      try {
        const newRegistrationData = {
          userName: userName.trim().toLocaleLowerCase(),
          fullName: fullName,
          emailId: emailAddress,
          password: password,
          confirmPassword: confirmPassword,
        };

        // send request to server (example)
        const response = await apiUrl.post(
          `${envConfig.USER_REGISTRATION_URL}`,
          newRegistrationData
        );

        const data = response.data;

        if (!data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-500">
                Unable to send otp on your given email address. Please check the
                email and try again.
              </p>
            </div>
          );
        } else {
          setUserNameGlobal(userName.trim().toLocaleLowerCase());
          setFullNameGlobal(fullName);
          setEmailIdGlobal(emailAddress);
          setPasswordGlobal(password);
          setConfirmPasswordGlobal(confirmPassword);
          navigate(`/verify-otp/${emailAddress}`);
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

  // Google Signup Process .............
  const googleResponse = async (res: GoogleResponseInstance): Promise<void> => {
    try {
      if (res.code) {
        const response: AxiosResponse<BackendResponseInstance> =
          await apiUrl.get(`${envConfig.GOOGLE_SIGNUP_URL}?code=${res.code}`, {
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
          if(response.data.details == "User registered successfully as director. Please go and sign in"){
            navigate("/sign-in")
          }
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
      InternalErrorRes(error);
      console.log("Error", error);
    }
  };

  const googleSignupHandler = useGoogleLogin({
    onSuccess: googleResponse,
    onError: (errorResponse) => {
      console.error("Google Login Error:", errorResponse);
      InternalErrorRes(errorResponse);
    },
    flow: "auth-code",
  });

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#d8d8d8]">
      <SignUpForm
        userName={userName}
        setFullName={setFullName}
        setIsUserNameAvailable={setIsUserNameAvailable}
        registerFormRef={registerFormRef}
        setNewUsername={setUserName}
        setNewEmailAddress={setEmailAddress}
        setSignupPassword={setPassword}
        setSignupConfirmPassword={setConfirmPassword}
        setIsStrongPassword={setIsStrongPassword}
        handleTermsAndConds={() => setIsTermsAndConditionCheck((prev) => !prev)}
        handleGoogleSignup={googleSignupHandler}
        isEmailNotValid={isEmailNotValid}
        isPasswordError={isPasswordNotValid}
        handleManualSignup={handleManualSignup}
        termsNotCheckError={termsNotCheckError}
      />
    </main>
  );
};

export default SignUp;
