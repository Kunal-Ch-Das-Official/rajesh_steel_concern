import React from "react";
import { BiLogInCircle } from "react-icons/bi";
import { FcGoogle } from "react-icons/fc";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import EmailInput from "../../../utils/ui/form-utils/inputs/EmailInput";
import PasswordInput from "../../../utils/ui/form-utils/inputs/PasswordInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import type { SignUpFormProps } from "../../../types/component-types/TypeComponentProps";
import GoogleIconBtn from "../../../utils/ui/buttons/GoogleIconBtn";
import PublicBreadCrumb from "../../../utils/ui/breadcrumbs/PublicBreadCrumb";
import CheckUserNameInput from "../../../utils/ui/form-utils/inputs/CheckUserNameInput";

const SignUpForm: React.FC<SignUpFormProps> = ({
  userName,
  setFullName,
  setIsUserNameAvailable,
  setNewUsername,
  setNewEmailAddress,
  setSignupPassword,
  setSignupConfirmPassword,
  handleTermsAndConds,
  handleGoogleSignup,
  handleManualSignup,
  isEmailNotValid,
  isPasswordError,
  termsNotCheckError,
  registerFormRef,
  setIsStrongPassword,
}) => {
  return (
    <section
      className="w-full max-w-2xl mx-auto bg-white px-8 py-2
     rounded-xl shadow shadow-slate-300 border border-gray-300"
    >
      <div className="relative -left-4">
        <PublicBreadCrumb navigateTo="/sign-in" btnContent="Back to signin" />
      </div>

      <h1 className="text-2xl font-medium pt-4">New Registration</h1>
      <p className="text-slate-500 pt-2">
        Hi, Signup and get access of Rajesh Steel Concern Workflow Management
        System 👋
      </p>

      <form
        className="my-6"
        onSubmit={handleManualSignup}
        ref={registerFormRef}
      >
        <div className="flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row w-full gap-2">
            {/* User name fields */}
            <CheckUserNameInput
              inputLabel="User Name"
              defaultText={undefined}
              values={userName}
              textValue={setNewUsername}
              setIsUserNameAvailable={setIsUserNameAvailable}
              placeHolderText="Enter your user name"
              isRequired={true}
              fieldId="register_new_username"
            />

            {/* Full name fields */}
            <TextInput
              inputLabel="Full Name"
              defaultText={undefined}
              textValue={setFullName}
              placeHolderText="Enter your good name"
              isRequired={true}
              fieldId="register_new_fullname"
            />
          </div>

          <div className="pb-4 pt-1">
            <EmailInput
              inputLabel="Register new email address"
              defaultEmail={undefined}
              emailValue={setNewEmailAddress}
              emailValidationError={isEmailNotValid}
              placeHolderText="email.id@example.com"
              isRequired={true}
              fieldId="signUp"
            />
          </div>

          <div className="flex flex-col sm:flex-row w-full max-w-2xl gap-2">
            <PasswordInput
             serialId={"password"}
              inputId="signup_password"
              passwordLabel="Enter your new password"
              inputValue={setSignupPassword}
              setIsStrongPassword={setIsStrongPassword}
              validationError={isPasswordError}
              errorMessage="Seems password and confirm password is not same."
            />
            <PasswordInput
             serialId={"confirm_password"}
              inputId="signup_confirm_password"
              passwordLabel="Enter your confirm password"
              inputValue={setSignupConfirmPassword}
              setIsStrongPassword={setIsStrongPassword}
              validationError={isPasswordError}
              errorMessage="Seems password and confirm password is not same."
            />
          </div>

          <div className="inline-flex justify-between items-center pt-4">
            {/* Remember me button  */}
            <label
              htmlFor="registration_terms_and_conditions"
              className="inline-flex items-center gap-1 text-sm text-gray-700
               cursor-pointer hover:text-blue-600 hover:underline"
            >
              <input
                onChange={(event) => handleTermsAndConds(event)}
                type="checkbox"
                id="registration_terms_and_conditions"
                className="w-3.5 h-3.5 border-slate-200
                             focus:bg-[#0048a7d9] cursor-pointe"
              />
              Terms and conditions
            </label>
          </div>

          <ThemeBtn
            btnType="submit"
            handleBtnClick={undefined}
            btnText="Sign Up"
            iconsLogo={<BiLogInCircle className="text-lg" />}
          />

          <div className="text-center text-base font-base inline-flex items-center w-full">
            <p className="border-b border-gray-400 w-full"></p>
            <span className="mx-4 text-gray-500 font-medium">Or</span>
            <p className="border-b border-gray-400 w-full"></p>
          </div>

          {/* Google Login Button  */}
          <GoogleIconBtn
            btnType="button"
            handleBtnClick={handleGoogleSignup}
            btnText="Sign Up with Google"
            iconsLogo={<FcGoogle className="w-6 h-6" />}
          />
        </div>
      </form>
      {termsNotCheckError === true && (
        <p className="text-[10px] text-rose-500 text-center mt-2">
          Please check the terms and conditions before submit.
        </p>
      )}
    </section>
  );
};

export default SignUpForm;
