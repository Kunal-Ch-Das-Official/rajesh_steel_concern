import React, { type Dispatch, type SetStateAction } from "react";
import { Modal } from "../../utils/ui/modals";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { IoAdd } from "react-icons/io5";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";

interface TypeAddNewMachineProps {
  isOpen: boolean;
  closeModal: Dispatch<SetStateAction<boolean>>;
  setMachineName: Dispatch<SetStateAction<string>>;
  handleAddNewMachine: (
    event: React.FormEvent<HTMLFormElement>
  ) => Promise<void>;
}

const AddNewMachine: React.FC<TypeAddNewMachineProps> = ({
  isOpen,
  closeModal,
  setMachineName,
  handleAddNewMachine,
}) => {
  return (
    <div>
      <Modal
        isOpen={isOpen}
        onClose={() => closeModal((prev) => !prev)}
        className="max-w-3xl"
      >
        <div className="relative w-full rounded-3xl bg-white shadow-xl">
          {/* Header */}
          <div className="sticky top-0 z-10 rounded-t-3xl border-b border-gray-100 bg-white px-6 py-5">
            <h4 className="text-xl font-semibold text-gray-900">
              Add new machine name
            </h4>
            <p className="mt-1 text-sm text-gray-500">
              Please add the machine name here and enter to submit
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleAddNewMachine}
            className="flex max-h-[70vh] flex-col"
          >
            {/* Body */}
            <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-6">
              <TextInput
                inputLabel="Machine Name"
                defaultText={undefined}
                textValue={setMachineName}
                placeHolderText="Enter machine name"
                isRequired={true}
                fieldId="machine_name"
              />
            </div>

            {/* Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:justify-end">
              <ThemeBtn
                btnType="submit"
                handleBtnClick={undefined}
                btnText="Add new"
                iconsLogo={<IoAdd className="text-lg" />}
              />
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default AddNewMachine;
