import React from "react";
import { BiLogInCircle } from "react-icons/bi";
import { FcGoogle } from "react-icons/fc";
import { Link } from "react-router-dom";
import EmailInput from "../../../utils/ui/form-utils/inputs/EmailInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import GoogleIconBtn from "../../../utils/ui/buttons/GoogleIconBtn";
import PasswordInput from "../../../utils/ui/form-utils/inputs/PasswordInput";
import type { SignInComponentProps } from "../../../types/component-types/TypeComponentProps";
import { FaKey } from "react-icons/fa";
import TransparentBtn from "../../../utils/ui/buttons/TransparentBtn";

const SignInForm: React.FC<SignInComponentProps> = ({
  setEmail,
  setPassword,
  setIsStrongPassword,
  isEmailNotValid,
  onsubmitHandler,
  handleRemember,
  handleGoogleLogin,
}) => {
  return (
    <div
      className="max-w-xl w-full mx-auto bg-white px-8 py-2 
    rounded-xl shadow shadow-slate-300 border border-gray-300"
    >
      <h1 className="text-2xl font-medium pt-4">Sign In</h1>
      <p className="text-slate-500 pt-2">
        Hi, Welcome back to Rajesh Steel Concern Workflow Management System 👋
      </p>

      <form className="my-6" onSubmit={onsubmitHandler}>
        <div className="flex flex-col">
          <div className="space-y-4">
            {/* Email field  */}
            <EmailInput
              inputLabel="Registered email address"
              defaultEmail={undefined}
              emailValue={setEmail}
              emailValidationError={isEmailNotValid}
              placeHolderText="yourmail@example.com"
              isRequired={true}
              fieldId="signIn"
            />

            {/* Password field  */}
            <PasswordInput
             serialId={"password"}
              inputId="signin_password"
              passwordLabel="Enter your password"
              inputValue={setPassword}
              setIsStrongPassword={setIsStrongPassword}
              validationError={undefined}
              errorMessage=""
            />
          </div>

          <div className="inline-flex justify-between items-center py-4">
            {/* Remember me button  */}
            <label
              htmlFor="remember"
              className="inline-flex items-center gap-1 text-sm text-gray-600 cursor-pointer"
            >
              <input
                type="checkbox"
                onChange={(event) => handleRemember(event)}
                id="remember"
                className="w-3.5 h-3.5 border-slate-200
                             focus:bg-[#004da4d9] cursor-pointer"
              />
              Remember me
            </label>
            <div>
              {/* Forgot password link  */}
              <Link
                to={"/forget-password"}
                className="font-medium text-sm hover:underline text-[#0f3670]"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          {/* Submit button  */}
          <ThemeBtn
            btnType="submit"
            handleBtnClick={undefined}
            btnText="Sign In"
            iconsLogo={<BiLogInCircle className="text-lg" />}
          />

          <div className="text-center text-base font-base inline-flex items-center w-full my-2">
            <p className="border-b border-gray-400 w-full"></p>
            <span className="mx-4 text-gray-500 font-medium">Or</span>
            <p className="border-b border-gray-400 w-full"></p>
          </div>

          {/* Google Login Button  */}

          <div className="flex flex-col sm:flex-row w-full gap-2">
            <GoogleIconBtn
              btnType="button"
              handleBtnClick={handleGoogleLogin}
              btnText="Sign In with Google"
              iconsLogo={<FcGoogle className="w-6 h-6" />}
            />
            <TransparentBtn
              btnType="submit"
              handleBtnClick={undefined}
              btnText="Use Passkey"
              iconsLogo={<FaKey className="text-lg hover:text-white" />}
            />
          </div>
        </div>

        <div className="text-sm text-gray-500 font-medium mb-4 mt-4">
          Don't have admin account? To get access and
          <Link to={"/sign-up"} className="text-blue-800 underline ml-1">
            Sign up
          </Link>
        </div>
      </form>
    </div>
  );
};

export default SignInForm;
