import React, { type SetStateAction } from "react";
import { Modal } from "../../utils/ui/modals";
import Option from "../../utils/ui/form-utils/options/Option";
import TransparentBtn from "../../utils/ui/buttons/TransparentBtn";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { MdOutlineClosedCaptionDisabled } from "react-icons/md";
import { LuSaveAll } from "react-icons/lu";
import TextArea from "../../utils/ui/form-utils/inputs/TextArea";

export interface TypeUpdateCostingStatus {
  handleSaveChanges: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isOpen: boolean;
  closeModal: React.Dispatch<SetStateAction<boolean>>;
  costingStatus: string;
  setCostingStatus: (value: string) => void;
  setRejectionMessage: React.Dispatch<SetStateAction<"APPROVED" | "REJECTED" | string>>;
}

const UpdateCostingStatus: React.FC<TypeUpdateCostingStatus> = ({
  handleSaveChanges,
  isOpen,
  closeModal,
  costingStatus,
  setCostingStatus,
  setRejectionMessage,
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
            Costing Approval Decision
          </h4>
          <p className="mt-1 text-sm text-gray-500">
            Please select corresponding costing sheet status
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
                  Costing Sheet Check
                </h5>
              </div>

              <Option
                isRequired={true}
                label="Select Decision"
                value={costingStatus}
                onChange={setCostingStatus}
                placeholder="Select a value.."
                options={[
                  { label: "Approve", value: "APPROVED" },
                  { label: "Reject", value: "REJECTED" },
                ]}
              />
            </section>

            {/* Section */}
            {costingStatus === "REJECTED" && (
              <section id="rejection_message">
                <h5 className="mb-4 text-base font-medium text-gray-900">
                  Rejection Message
                </h5>

                <TextArea
                  textareaLabel="Rejection Message"
                  defaultText={undefined}
                  onChange={setRejectionMessage}
                  placeHolderText="Please add a rejection message to understand the issue."
                  isRequired={false}
                  fieldId="rejection_message_field"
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

export default UpdateCostingStatus;
