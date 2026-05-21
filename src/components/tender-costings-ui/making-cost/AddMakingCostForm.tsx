import React, { type Dispatch, type SetStateAction } from "react";
import { Modal } from "../../../utils/ui/modals";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import { LuSaveAll } from "react-icons/lu";
import type { TypeMakingCharge } from "../../../types/component-types/TypeComponentProps";

interface TypeAddMakingCostForm {
  makingCostData: TypeMakingCharge | null;
  setMakingCostData: Dispatch<SetStateAction<TypeMakingCharge>>;
  handleAddMakingCost: () => void;
  isMakingCostModalOpen: boolean;
  setIsMakingCostModalOpen: Dispatch<SetStateAction<boolean>>;
}

const AddMakingCostForm: React.FC<TypeAddMakingCostForm> = ({
  makingCostData,
  setMakingCostData,
  handleAddMakingCost,
  isMakingCostModalOpen,
  setIsMakingCostModalOpen,
}) => {
  return (
    <Modal
      isOpen={isMakingCostModalOpen}
      onClose={() => setIsMakingCostModalOpen(false)}
      className="max-w-[720px] m-4"
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-10 shadow-xl space-y-6">
        {/* ================= Header ================= */}
        <div>
          <h2 className="text-2xl font-semibold text-slate-800">
            Add Making & Machining Cost
          </h2>
          <p className="text-sm text-slate-500">
            Enter making & machining details below
          </p>
        </div>

        {/* ================= Form ================= */}
        <div className="space-y-4">
          {/* Item Name */}
          <TextInput
            defaultText={makingCostData ? makingCostData.cause : undefined}
            placeHolderText="Enter work title"
            inputLabel="Work Title"
            isRequired
            fieldId="work_title"
            textValue={(v) =>
              setMakingCostData((prev) => ({
                ...prev,
                cause: v,
              }))
            }
          />

          {/* Rate + Unit */}
          <section className="flex flex-col md:flex-row gap-3">
            <div className="w-full">
              <NumberInput
                defaultNumber={
                  makingCostData ? Number(makingCostData.rate) : undefined
                }
                placeHolderText="Enter rate"
                inputLabel="Rate"
                isRequired
                fieldId="making_cost_rate"
                numberValue={(v) =>
                  setMakingCostData((prev) => ({
                    ...prev,
                    rate: String(v),
                  }))
                }
              />
            </div>
          </section>

          {/* ================= Actions ================= */}
          <div className="flex justify-end pt-4">
            <ThemeBtn
              btnType="button"
              btnText="Save Changes"
              iconsLogo={<LuSaveAll />}
              handleBtnClick={() => {
                handleAddMakingCost();
                setIsMakingCostModalOpen(false);
              }}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AddMakingCostForm;
