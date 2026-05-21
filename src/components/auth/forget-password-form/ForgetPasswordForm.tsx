import React from "react";
import { RiExchangeLine } from "react-icons/ri";
import EmailInput from "../../../utils/ui/form-utils/inputs/EmailInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import type { TypeForgotPassword } from "../../../types/component-types/TypeComponentProps";
import PublicBreadCrumb from "../../../utils/ui/breadcrumbs/PublicBreadCrumb";

const ForgetPasswordForm: React.FC<TypeForgotPassword> = ({
  setEmail,
  isEmailNotValid,
  handleSendLink,
  setTermsTrue,
}) => {
  return (
    <div className="max-w-xl w-full mx-auto bg-white px-8 py-2 rounded-xl shadow shadow-slate-300">
      <div className="relative -left-4">
        <PublicBreadCrumb navigateTo="/sign-in" btnContent="Back to signin" />
      </div>
      <h1 className="text-2xl font-medium pt-4">Reset Password Link</h1>
      <p className="text-slate-500 pt-2">
        Enter your new password and confirm it for change.
      </p>

      <form className="my-6" onSubmit={handleSendLink}>
        <div className="flex flex-col space-y-4">
          {/* Email field  */}
          <EmailInput
            inputLabel="Registered email address"
            defaultEmail={undefined}
            emailValue={setEmail}
            emailValidationError={isEmailNotValid}
            placeHolderText="your.email@example.com"
            isRequired={true}
            fieldId="sendLinkEmail"
          />

          <div className="inline-flex justify-between items-center pt-4">
            {/* Remember me button  */}
            <label
              htmlFor="terms_&_conditions"
              className="inline-flex items-center gap-1 text-sm text-gray-600 cursor-pointer"
            >
              <input
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setTermsTrue(event.target.checked)
                }
                type="checkbox"
                id="terms_&_conditions"
                className="w-3.5 h-3.5 border-slate-200
                              focus:bg-[#004ea7d9] cursor-pointe"
              />
              <p className="hover:underline hover:text-blue-600">
                Terms and conditions
              </p>
            </label>
            <div></div>
          </div>

          {/* Submit button  */}
          <ThemeBtn
            btnType="submit"
            handleBtnClick={undefined}
            btnText="Get Reset Link"
            iconsLogo={<RiExchangeLine className="text-lg" />}
          />
        </div>
      </form>
    </div>
  );
};

export default ForgetPasswordForm;
