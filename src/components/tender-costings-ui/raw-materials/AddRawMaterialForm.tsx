import React, { type Dispatch, type SetStateAction, useEffect } from "react";
import { Modal } from "../../../utils/ui/modals";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import { LuSaveAll } from "react-icons/lu";
import type { TypeAddRawMaterialData } from "../../../types/component-types/TypeComponentProps";
import RawMaterialSearch from "../../../utils/ledger-input/RawMaterialSearch";

interface TypeAddRawMaterialFormProps {
  rawMaterialData: TypeAddRawMaterialData | null;
  setRawMaterialData: Dispatch<SetStateAction<TypeAddRawMaterialData>>;
  handleAddRawMaterials: () => void;
  isRawMaterialModalOpen: boolean;
  setIsRawMaterialModalOpen: Dispatch<SetStateAction<boolean>>;
}

const AddRawMaterialForm: React.FC<TypeAddRawMaterialFormProps> = ({
  rawMaterialData,
  setRawMaterialData,
  handleAddRawMaterials,
  isRawMaterialModalOpen,
  setIsRawMaterialModalOpen,
}) => {
  // Reset form on close
  useEffect(() => {
    if (!isRawMaterialModalOpen) {
      setRawMaterialData({
        id: "",
        itemName: "",
        ratePerKg: "",
        weightPerPcs: "",
        inwardCarriageCharge: 0,
      });
    }
  }, [isRawMaterialModalOpen, setRawMaterialData]);

  return (
    <Modal
      isOpen={isRawMaterialModalOpen}
      onClose={() => setIsRawMaterialModalOpen(false)}
      className="max-w-[720px] m-4"
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-10 shadow-xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-800">
            Add New Required Raw Material
          </h2>
          <p className="text-sm text-slate-500">
            Type to search or enter a new name directly (Tally Mode)
          </p>
        </div>

        <div className="space-y-4">
          {/* Merged Search & Input:
             This component must support 'onChange' for fresh typing 
             and 'onSelect' for picking existing records.
          */}
          <RawMaterialSearch
            value={rawMaterialData?.itemName || ""}
            // 1. Tally "Fresh Entry": When user types, update itemName and reset ID
            onChange={(newValue) => {
              setRawMaterialData((prev) => ({
                ...prev,
                id: "", // Important: No ID means it's a new entry
                itemName: newValue,
              }));
            }}
            // 2. Tally "Suggestion Selection": When user picks from list, populate all data
            onSelect={(item) => {
              setRawMaterialData({
                id: item.id,
                itemName: item.itemName,
                ratePerKg: item.ratePerKg ? String(item.ratePerKg) : "",
                weightPerPcs: item.weightPerPcs
                  ? String(item.weightPerPcs)
                  : "",
                inwardCarriageCharge: item.inwardCharge || 0,
              });
            }}
          />

          <section className="flex flex-col md:flex-row gap-3">
            <div className="w-full">
              <NumberInput
                key={`rate-${rawMaterialData?.id || "manual"}`}
                defaultNumber={
                  rawMaterialData?.ratePerKg
                    ? Number(rawMaterialData.ratePerKg)
                    : undefined
                }
                inputLabel="Rate / 1 Kg's"
                isRequired
                fieldId="rate"
                numberValue={(v) =>
                  setRawMaterialData((prev) => ({
                    ...prev,
                    ratePerKg: String(v),
                  }))
                }
                placeHolderText="0.00"
              />
            </div>

            <div className="w-full">
              <NumberInput
                key={`weight-${rawMaterialData?.id || "manual"}`}
                defaultNumber={
                  rawMaterialData?.weightPerPcs
                    ? Number(rawMaterialData.weightPerPcs)
                    : undefined
                }
                inputLabel="Weight / Kg's"
                isRequired
                fieldId="weight_pcs"
                numberValue={(v) =>
                  setRawMaterialData((prev) => ({
                    ...prev,
                    weightPerPcs: String(v),
                  }))
                }
                placeHolderText="0.00"
              />
            </div>

            <div className="w-full">
              <NumberInput
                key={`inward-${rawMaterialData?.id || "manual"}`}
                defaultNumber={
                  rawMaterialData?.inwardCarriageCharge || undefined
                }
                inputLabel="Inward Carriage Cost"
                isRequired
                fieldId="inward_carriage_cost"
                numberValue={(v) =>
                  setRawMaterialData((prev) => ({
                    ...prev,
                    inwardCarriageCharge: Number(v),
                  }))
                }
                placeHolderText="0.00"
              />
            </div>
          </section>

          <div className="flex justify-end pt-4">
            <ThemeBtn
              btnType="button"
              btnText="Save Changes"
              iconsLogo={<LuSaveAll />}
              handleBtnClick={() => {
                handleAddRawMaterials();
                setIsRawMaterialModalOpen(false);
              }}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AddRawMaterialForm;
