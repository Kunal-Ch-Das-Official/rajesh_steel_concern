import React from "react";
import { Modal } from "../../../utils/ui/modals";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import TransparentBtn from "../../../utils/ui/buttons/TransparentBtn";
import { LuSaveAll } from "react-icons/lu";
import { MdOutlineClosedCaptionDisabled } from "react-icons/md";
import type { TypeProfileUpdate } from "../../../types/component-types/TypeComponentProps";


const ProfileUpdateForm: React.FC<TypeProfileUpdate> = ({
  currentName,
  setFullName,

  //   2. Street Name
  currentStreetName,
  setStreetName,

  // 3. Pin Code
  currentPinCode,
  setPinCode,

  // 5. City
  currentCity,
  setCity,

  // 6. State
  currentRegionalState,
  setRegionalState,

  // 7. Country
  currentCountry,
  setCountry,

  //   Required functions
  handleSaveChanges,
  isOpen,
  closeModal,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[700px] m-4 ">
      <div
        className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto
       rounded-3xl bg-white p-4  lg:p-11"
      >
        <div className="px-2 pr-14">
          <h4 className="mb-2 text-2xl font-semibold text-gray-800">
            Edit Personal Information
          </h4>
          <p className="mb-6 text-sm text-gray-500 lg:mb-7">
            Update your details to keep your profile up-to-date.
          </p>
        </div>
        <form className="flex flex-col" onSubmit={handleSaveChanges}>
          <div className="no-scrollbar h-[450px] overflow-y-auto px-2 pb-3">
            <div>
              <h5 className="mb-5 text-lg font-medium text-gray-800 lg:mb-6">
                Meta Information
              </h5>

              <div className="grid grid-cols-1">
                <div id="update_full_name" className="w-full">
                  <TextInput
                    inputLabel="Full Name"
                    defaultText={currentName || ""}
                    textValue={setFullName}
                    placeHolderText="Enter your good name"
                    isRequired={false}
                    fieldId="update_new_fullname"
                  />
                </div>
              </div>
            </div>
            <div className="mt-7">
              <h5 className="mb-5 text-lg font-medium text-gray-800 lg:mb-6">
                Personal Information
              </h5>

              <div id="street_name">
                <TextInput
                  inputLabel="Edit Street Name"
                  defaultText={
                    currentStreetName === null ? undefined : currentStreetName
                  }
                  textValue={setStreetName}
                  placeHolderText="Add your street name"
                  isRequired={false}
                  fieldId="add_street_name"
                />
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-2">
                <div id="pincode" className="w-full">
                  <TextInput
                    inputLabel="Edit Pin Code"
                    defaultText={
                      currentPinCode === null ? undefined : currentPinCode
                    }
                    textValue={setPinCode}
                    placeHolderText="Add your pincode here"
                    isRequired={false}
                    fieldId="add_pincode"
                  />
                </div>

                <div id="city" className="w-full">
                  <TextInput
                    inputLabel="Edit City"
                    defaultText={currentCity === null ? undefined : currentCity}
                    textValue={setCity}
                    placeHolderText="Add your city here"
                    isRequired={false}
                    fieldId="add_city"
                  />
                </div>
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-2">
                <div id="state" className="w-full">
                  <TextInput
                    inputLabel="Edit State"
                    defaultText={
                      currentRegionalState === null
                        ? undefined
                        : currentRegionalState
                    }
                    textValue={setRegionalState}
                    placeHolderText="Add your state here"
                    isRequired={false}
                    fieldId="add_state"
                  />
                </div>

                <div id="country" className="w-full">
                  <TextInput
                    inputLabel="Edit Country"
                    defaultText={
                      currentCountry === null ? undefined : currentCountry
                    }
                    textValue={setCountry}
                    placeHolderText="Add your country name"
                    isRequired={false}
                    fieldId="add_country"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col lg:flex-row items-center gap-3 px-2 mt-6 lg:justify-end">
            <TransparentBtn
              btnType="button"
              handleBtnClick={closeModal}
              btnText="Close"
              iconsLogo={
                <MdOutlineClosedCaptionDisabled className="text-lg hover:text-white" />
              }
            />

            <ThemeBtn
              btnType="submit"
              handleBtnClick={undefined}
              btnText="Save Changes"
              iconsLogo={<LuSaveAll className="text-lg" />}
            />
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default ProfileUpdateForm;
