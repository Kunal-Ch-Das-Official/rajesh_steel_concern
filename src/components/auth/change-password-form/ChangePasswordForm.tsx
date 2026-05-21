import React from "react";
import { RiExchangeLine } from "react-icons/ri";
import PasswordInput from "../../../utils/ui/form-utils/inputs/PasswordInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import type { TypeResetPassword } from "../../../types/component-types/TypeComponentProps";

const ChangePasswordForm: React.FC<TypeResetPassword> = ({
  setTermsTrue,
  passwordError,
  setPassword,
  setIsStrongPassword,
  setConfirmPassword,
  handleResetPassword,
}) => {
  return (
    <div className="max-w-xl w-full mx-auto bg-white px-8 py-2 rounded-xl shadow-lg 
    border border-gray-200 shadow-slate-300">
      <h1 className="text-2xl font-medium pt-4">Change Password</h1>
      <p className="text-slate-500 pt-2">
        Enter your new password and confirm it for change.
      </p>

      <form className="mt-6 mb-6" onSubmit={handleResetPassword}>
        <div className="flex flex-col space-y-1">
          {/* Password field  */}
          <PasswordInput
            serialId={"password"}
            inputId="reset_password"
            passwordLabel="Enter password"
            inputValue={setPassword}
            setIsStrongPassword={setIsStrongPassword}
            validationError={passwordError}
            errorMessage="Seems password and confirm password are not same"
          />

          {/* Confirm Password field  */}
          <PasswordInput
            serialId={"confirm_password"}
            inputId="reset_confirm_password"
            passwordLabel="Enter confirm password"
            inputValue={setConfirmPassword}
            setIsStrongPassword={setIsStrongPassword}
            validationError={passwordError}
            errorMessage="Seems password and confirm password are not same"
          />

          <div className="inline-flex justify-between items-center pt-4 pb-2">
            {/* Remember me button  */}
            <label
              htmlFor="reset_password_terms"
              className="inline-flex items-center gap-1 text-sm
               text-gray-600 cursor-pointer hover:text-blue-600 hover:underline"
            >
              <input
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setTermsTrue(event.target.checked)
                }
                type="checkbox"
                id="reset_password_terms"
                className="w-3.5 h-3.5 border-slate-200
                             focus:bg-[#0043a7d9] cursor-pointer"
              />
              Terms and conditions
            </label>
            <div></div>
          </div>

          {/* Submit button  */}
          <ThemeBtn
            btnType="submit"
            handleBtnClick={undefined}
            btnText="Reset Password"
            iconsLogo={<RiExchangeLine className="text-lg" />}
          />
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordForm;
