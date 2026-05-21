import React, { type SetStateAction } from "react";
import { Modal } from "../../utils/ui/modals";
import Option from "../../utils/ui/form-utils/options/Option";
import TransparentBtn from "../../utils/ui/buttons/TransparentBtn";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { MdOutlineClosedCaptionDisabled } from "react-icons/md";
import { LuSaveAll } from "react-icons/lu";

export interface TypeUpdateProfileStatus {
  handleSaveChanges: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isOpen: boolean;
  closeModal: React.Dispatch<SetStateAction<boolean>>;
  accountStatus: string;
  setAccountStatus: (value: string) => void;
  assignRole: string;
  setAssignRole: (value: string) => void;
}

const UpdateProfileStatus: React.FC<TypeUpdateProfileStatus> = ({
  handleSaveChanges,
  isOpen,
  closeModal,
  accountStatus,
  setAccountStatus,
  assignRole,
  setAssignRole,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => closeModal((prev) => !prev)}
      className="max-w-3xl"
    >
      <div className="relative w-full rounded-3xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 rounded-t-3xl border-b border-gray-100 bg-white px-6 py-5">
          <h4 className="text-xl font-semibold text-gray-900">
            Profile Status Decision
          </h4>
          <p className="mt-1 text-sm text-gray-500">
            Keep your profile accurate and up to date.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSaveChanges}
          className="flex max-h-[70vh] flex-col"
        >
          {/* Body */}
          <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-6">
            {/* Section */}
            <section className="mb-10">
              <div className="mb-4 flex items-center justify-between">
                <h5 className="text-base font-medium text-gray-900">
                  Users account activation
                </h5>
              </div>

              <Option
                isRequired={true}
                label="Select Account Status"
                value={accountStatus}
                onChange={setAccountStatus}
                placeholder="Select a value.."
                options={[
                  { label: "Approve", value: "APPROVED" },
                  { label: "Reject", value: "REJECTED" },
                ]}
              />
            </section>

            {/* Section */}
            {accountStatus === "APPROVED" && (
              <section id="assign_role">
                <h5 className="mb-4 text-base font-medium text-gray-900">
                  Account Type
                </h5>

                <Option
                  label="Assign Role"
                  isRequired={false}
                  value={assignRole}
                  onChange={setAssignRole}
                  placeholder="Select users role.."
                  options={[
                    { label: "Director", value: "DIRECTOR" },
                    { label: "Human Resources", value: "HUMAN_RESOURCE" },
                    { label: "Employee", value: "EMPLOYEE" },
                    { label: "Vendor", value: "VENDOR" },
                    { label: "User", value: "USER" },
                  ]}
                />
              </section>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:justify-end">
            <TransparentBtn
              btnType="button"
              handleBtnClick={() => closeModal((prev) => !prev)}
              btnText="Close"
              iconsLogo={<MdOutlineClosedCaptionDisabled className="text-lg" />}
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

export default UpdateProfileStatus;
