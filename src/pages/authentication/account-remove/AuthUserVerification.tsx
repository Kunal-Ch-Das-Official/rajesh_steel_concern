import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTPVerificationForm from "../../../components/auth/otp-verification-form/OTPVerificationForm";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";

const AuthUserVerification: React.FC = () => {
  const navigate = useNavigate()
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);


  const { userEmail } = useParams<{ userEmail?: string }>();

  const handleResendOtp = async (): Promise<void> => {
    if (loading) return;

    try {
      setLoading(true);

      const response = await apiUrl.post(
        envConfig.VERIFY_REMOVE_ACCOUNT,
        {},
        { withCredentials: true }
      );

      toast.success(
        <div>
          <strong className="text-green-600">
            {response.data?.message || "OTP sent"}
          </strong>
          <p className="text-xs text-gray-800">
            {response.data?.details}
          </p>
        </div>
      );
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmRemoveAccount = async () => {
    if (loading) return;

    const oneTimePassword = otp.join("");

    if (oneTimePassword.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await apiUrl.delete(
        envConfig.CONFIRM_REMOVE_ACCOUNT,
        {
          data: { oneTimePassword },
          withCredentials: true,
        }
      );

      navigate("/sign-in")
      toast.success(
        <div>
          <strong className="text-green-600">
            {response.data?.message}
          </strong>
          <p className="text-xs text-gray-800">
            {response.data?.details}
          </p>
        </div>
      );

    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex items-center justify-center">
      <OTPVerificationForm
        recipientEmail={userEmail ?? "your email"}
        headingText="Please verify this is you"
        subHeadingText="We have sent a six-digit one-time password to your email address."
        buttonDynamicStyle="bg-[#0f427d] text-white hover:bg-white hover:text-[#110f7d] border border-[#0f427d]"
        buttonText={loading ? "Verifying..." : "Verify OTP"}
        otp={otp}
        setOtp={setOtp}
        handleVerifyBtnClick={handleConfirmRemoveAccount}
        onResendBtnClickHandler={handleResendOtp}
        isRemoveVerifier={true}
      />
    </main>
  );
};

export default AuthUserVerification;
