import React, { useState } from "react";
import OTPVerificationForm from "../../../components/auth/otp-verification-form/OTPVerificationForm";
import { useNavigate, useParams } from "react-router";
import { useSignUpDataStore } from "../../../../store/useSignUpDataStore";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import Notice from "../../../utils/ui/modals/Notice";
import directorsId from "../../../data/directorsId";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";

const VerifyEmailId: React.FC = () => {
  const navigate = useNavigate();
  const { userName, fullName, email, password, confirmPassword } =
    useSignUpDataStore();
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [popupOpen, setPopUpOpen] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [isDirector, setIsDirector] = useState<boolean>(false);
  const { emailId } = useParams<{
    emailId: string;
  }>();

  // OTP Verification
  const handleOtpVerification = async () => {
    const convertedOtp = otp.join("");
    const confirmationCode = parseInt(convertedOtp);
    const reqBody = {
      verificationCode: confirmationCode,
    };
    try {
      const response = await apiUrl.post(
        envConfig.USER_SIGNUP_OTP_VALIDATE_URL,
        reqBody
      );
      if (response.data) {
        setIsSuccess(true);
        if (directorsId.includes(email)) {
          setIsDirector(true);
        }
      }
    } catch (error: unknown) {
      throw new Error(`Failed to verify OTP due to: ${error}`);
    } finally {
      setPopUpOpen(true);
    }
  };

  // Re-Send OTP
  const handleSignUpOtpReSend = async () => {
    if (!userName || !fullName || !emailId || !password || !confirmPassword) {
      toast.error(
        <div>
          <strong className="text-rose-600">Failed!</strong>
          <p className="text-xs text-gray-500">
            Something went wrong, Some provided field got lost. Please do
            register again.
          </p>
        </div>
      );
    } else {
      try {
        const newRegistrationData = {
          userName: userName,
          fullName: fullName,
          emailId: email,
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
          toast.success(
            <div>
              <strong className="text-green-600">Successful!</strong>
              <p className="text-xs text-gray-700">
                Six digit otp has been sended to your email address.
              </p>
            </div>
          );
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#d8d8d8]">
      <OTPVerificationForm
        recipientEmail={!emailId ? email : emailId}
        headingText="Verify Your Email Address With OTP."
        subHeadingText="We have send you a six digit one time password to your provided email address. Please confirm that you get register."
        buttonDynamicStyle="bg-[#0f427d] text-white hover:bg-white hover:text-[#110f7d] border border-[#0f427d]"
        buttonText="Verify OTP"
        otp={otp}
        setOtp={setOtp}
        handleVerifyBtnClick={handleOtpVerification}
        onResendBtnClickHandler={handleSignUpOtpReSend}
        isRemoveVerifier={false}
      />

      {popupOpen && (
        <>
          {isSuccess ? (
            <Notice
              popupTitle="Account Has Been Created Successfully!"
              popupDetails={
                isDirector === true
                  ? "Please sign in for active your new account."
                  : "Currently your account is not active. Once it is get activate you will receive an email confirmation from our side. Until please don't try to login or signup."
              }
              mountUnmount={popupOpen}
              setMountUnmount={() => {
                setPopUpOpen(false);
                navigate("/sign-in");
              }}
              closeBtnColor="bg-white border-green-500 border rounded-lg text-green-500 hover:text-white hover:bg-green-500 cursor-pointer"
              closeBtnText={isDirector === true ? "Login" : "Okay"}
            />
          ) : (
            <Notice
              popupTitle="OTP Verification Failed!"
              popupDetails="Please provide a valid otp. Provided otp and expected otp is not same"
              mountUnmount={true}
              setMountUnmount={() => navigate(-1)}
              closeBtnColor="bg-white border-rose-500 border rounded-lg text-rose-500 hover:text-white hover:bg-rose-500 cursor-pointer"
              closeBtnText="Try again"
            />
          )}
        </>
      )}
    </main>
  );
};

export default VerifyEmailId;
