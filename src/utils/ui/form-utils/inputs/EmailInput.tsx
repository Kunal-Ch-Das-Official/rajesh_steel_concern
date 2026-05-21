import React from "react";
import type { TypeEmailInput } from "../../../../types/utility-types/InputTypes";


const EmailInput: React.FC<TypeEmailInput> = ({
  inputLabel,
  defaultEmail,
  emailValue,
  emailValidationError,
  placeHolderText,
  isRequired,
  fieldId,
}) => {
  return (
    <section>
      <label
        htmlFor={fieldId}
        className="block mb-2 text-sm font-medium text-slate-600"
      >
 {inputLabel}{""}{isRequired === true && <span className="text-rose-500 ml-2">*</span>}
      </label>
      <input
        type="email"
        defaultValue={defaultEmail}
        name={fieldId}
        id={fieldId}
        autoComplete="on"
        className={`bg-white border lowercase ${
          emailValidationError === true
            ? "border-rose-500 focus:border-rose-500 shadow-sm shadow-rose-300"
            : "border-gray-300"
        } text-gray-900 rounded-lg focus:outline-none focus:shadow-sm focus:shadow-blue-300
            focus:border-blue-400 
        block w-full p-2 text-sm`}
        placeholder={placeHolderText}
        required={isRequired}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          emailValue(e.target.value)
        }
      />
      {emailValidationError === true && (
        <p className="ml-1 mt-1 text-rose-500 font-sm text-xs my-0 py-0">
          Seems email address is invalid.
        </p>
      )}
    </section>
  );
};

export default EmailInput;
