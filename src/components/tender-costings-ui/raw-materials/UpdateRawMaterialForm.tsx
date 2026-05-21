import React, { type Dispatch, type SetStateAction } from "react";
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

const UpdateRawMaterialForm: React.FC<TypeAddRawMaterialFormProps> = ({
  rawMaterialData,
  setRawMaterialData,
  handleAddRawMaterials,
  isRawMaterialModalOpen,
  setIsRawMaterialModalOpen,
}) => {
  return (
    <Modal
      isOpen={isRawMaterialModalOpen}
      onClose={() => setIsRawMaterialModalOpen(false)}
      className="max-w-[720px] m-4"
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-10 shadow-xl space-y-6">
        {/* ================= Header ================= */}
        <div>
          <h2 className="text-2xl font-semibold text-slate-800">
            Update Required Raw Material
          </h2>
          <p className="text-sm text-slate-500">
            Search to link an existing ledger or enter new details manually.
          </p>
        </div>

        {/* ================= Form ================= */}
        <div className="space-y-4">
          {/* Tally-style Search & Input */}
          <RawMaterialSearch
            value={rawMaterialData?.itemName || ""}
            // 1. Manual Typing: Updates name and clears ID (marks as new if not in DB)
            onChange={(newValue) => {
              setRawMaterialData((prev) => ({
                ...prev,
                id: "", 
                itemName: newValue,
              }));
            }}
            // 2. Suggestion Selection: Loads all previous values from DB
            onSelect={(item) => {
              setRawMaterialData({
                id: item.id,
                itemName: item.itemName,
                ratePerKg: item.ratePerKg ? String(item.ratePerKg) : "",
                weightPerPcs: item.weightPerPcs ? String(item.weightPerPcs) : "",
                inwardCarriageCharge: item.inwardCharge || 0,
              });
            }}
          />

          {/* Rate + Weight + Carriage */}
          <section className="flex flex-col md:flex-row gap-3">
            <div className="w-full">
              <NumberInput
                // The key ensures the input refreshes when a suggestion is picked
                key={`rate-upd-${rawMaterialData?.id || "manual"}`}
                defaultNumber={
                  rawMaterialData?.ratePerKg
                    ? Number(rawMaterialData.ratePerKg)
                    : undefined
                }
                placeHolderText="Enter rate"
                inputLabel="Rate / 1 Kg's"
                isRequired
                fieldId="rate_update"
                numberValue={(v) =>
                  setRawMaterialData((prev) => ({
                    ...prev,
                    ratePerKg: String(v),
                  }))
                }
              />
            </div>

            <div className="w-full">
              <NumberInput
                key={`weight-upd-${rawMaterialData?.id || "manual"}`}
                defaultNumber={
                  rawMaterialData?.weightPerPcs
                    ? Number(rawMaterialData.weightPerPcs)
                    : undefined
                }
                placeHolderText="Enter weight"
                inputLabel="Weight / Kg's"
                isRequired
                fieldId="weight_pcs_update"
                numberValue={(v) =>
                  setRawMaterialData((prev) => ({
                    ...prev,
                    weightPerPcs: String(v),
                  }))
                }
              />
            </div>

            <div className="w-full">
              <NumberInput
                key={`inward-upd-${rawMaterialData?.id || "manual"}`}
                defaultNumber={
                  rawMaterialData?.inwardCarriageCharge || undefined
                }
                placeHolderText="Enter cost"
                inputLabel="Inward Carriage Cost"
                isRequired
                fieldId="inward_carriage_cost_update"
                numberValue={(v) =>
                  setRawMaterialData((prev) => ({
                    ...prev,
                    inwardCarriageCharge: Number(v),
                  }))
                }
              />
            </div>
          </section>

          {/* ================= Actions ================= */}
          <div className="flex justify-end pt-4">
            <ThemeBtn
              btnType="button"
              btnText="Update Details"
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

export default UpdateRawMaterialForm;