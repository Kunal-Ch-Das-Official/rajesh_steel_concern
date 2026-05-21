import React, { useEffect, useState, useCallback } from "react";
import type { TypeCheckUserNameInput } from "../../../../types/utility-types/InputTypes";
import envConfig from "../../../../config/envConfig";
import quickFetch from "../../../../apis/quickFetch";

const CheckUserNameInput: React.FC<TypeCheckUserNameInput> = ({
  inputLabel,
  defaultText,
  values,
  textValue,
  placeHolderText,
  isRequired,
  fieldId,
  inputRef,
  setIsUserNameAvailable,
}) => {
  const [availability, setAvailability] = useState<
    "" | "checking" | "available" | "taken"
  >("");

  // -------------------------------
  //  Reset availability here (React Approved)
  // -------------------------------
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
 const cleaned = e.target.value.replace(/\s+/g, ""); 
    textValue(cleaned);

    if (val.trim() === "") {
      setAvailability(""); // 👍 Allowed: inside event handler
    } else {
      setAvailability("checking"); // also allowed
    }
  };

  
  // -------------------------------
  //   Check Username (async)
  // -------------------------------
  const checkUsername = useCallback(async () => {
    try {
      const res = await quickFetch.get(
        `${envConfig.CHECK_USERNAME_AVAILABILITY}?username=${values}`
      );
      const data = await res.data;
      setAvailability(data.available ? "available" : "taken");
      setIsUserNameAvailable(data.available)
    } catch (error) {
      console.error(error);
    }
  }, [values, setIsUserNameAvailable]);

  // -------------------------------
  //   Debounce UseEffect (NO top-level setState)
  // -------------------------------
  useEffect(() => {
    if (!values.trim()) return; // just skip, NOT allowed to update state

    const timer = setTimeout(() => {
      checkUsername();
    }, 500);

    return () => clearTimeout(timer);
  }, [values, checkUsername]);

  return (
    <div className="w-full">
      <label
        htmlFor={fieldId}
        className="block mb-2 text-sm font-medium text-gray-600"
      >
        {inputLabel}
        {isRequired && <span className="text-rose-500 ml-2">*</span>}
      </label>

      <input
        ref={inputRef}
        type="text"
        defaultValue={defaultText}
        name={fieldId}
        value={values}
        id={fieldId}
        className="bg-white border border-gray-300 text-gray-900 rounded-lg
          focus:outline-none focus:shadow-sm focus:shadow-blue-300 
          focus:border-blue-400 block w-full p-2 text-sm lowercase whitespace-nowrap"
        placeholder={placeHolderText}
        required={isRequired}
        onChange={handleChange} 
      />

      <div className="text-sm mt-1 h-2">
        {availability === "checking" && (
          <span className="text-gray-500">Checking…</span>
        )}
        {availability === "available" && (
          <span className="text-green-600">✔ Username is available</span>
        )}
        {availability === "taken" && (
          <span className="text-rose-600">✖ Username already taken</span>
        )}
      </div>
    </div>
  );
};

export default CheckUserNameInput;
