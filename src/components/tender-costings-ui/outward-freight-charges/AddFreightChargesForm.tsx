import React, { type Dispatch, type SetStateAction } from "react";
import { Modal } from "../../../utils/ui/modals";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import { LuSaveAll } from "react-icons/lu";
import type { TypeFreightCharge } from "../../../types/component-types/TypeComponentProps";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";

interface TypeAddFreightChargesFormProps {
  freightCostData: TypeFreightCharge | null;
  setFreightCostData: Dispatch<SetStateAction<TypeFreightCharge>>;
  handleAddFreightCharge: () => void;
  isFreightCostModalOpen: boolean;
  setIsFreightCostModalOpen: Dispatch<SetStateAction<boolean>>;
}

const AddFreightChargesForm: React.FC<TypeAddFreightChargesFormProps> = ({
  freightCostData,
  setFreightCostData,
  handleAddFreightCharge,
  isFreightCostModalOpen,
  setIsFreightCostModalOpen,
}) => {
  // Helper to get clean label names based on selection
  const getUnitLabel = () => {
    switch (freightCostData?.quantityType) {
      case "PCS":
        return "Pieces";
      case "SET":
        return "Sets";
      case "KG":
        return "Kg's";
      default:
        return "Units";
    }
  };



  return (
    <Modal
      isOpen={isFreightCostModalOpen}
      onClose={() => setIsFreightCostModalOpen(false)}
      className="max-w-[800px] w-full m-4" // Slightly wider to accommodate the 3-tab toggle
    >
      <div className="relative w-full rounded-2xl bg-white p-6 lg:p-8 shadow-xl space-y-8">
        {/* --- Header --- */}
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-xl lg:text-2xl font-bold text-slate-800 tracking-tight">
            Consignee Freight Charges
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Specify the transportation rates and total quantity for this
            destination.
          </p>
        </div>

        {/* --- Form Body --- */}
        <div className="space-y-6">
          <TextInput
            defaultText={freightCostData?.consignee}
            placeHolderText="Enter location (e.g. New Delhi, TKD)"
            inputLabel="Consignee Location"
            isRequired
            fieldId="consignee_location"
            textValue={(v) =>
              setFreightCostData((prev) => ({ ...prev, consignee: v }))
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-end bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
            {/* Rate Input */}
            <div className="lg:col-span-4">
              <NumberInput
                defaultNumber={Number(freightCostData?.rate) || undefined}
                placeHolderText="0.00"
                inputLabel={`Rate / ${getUnitLabel()}`}
                isRequired
                fieldId="freight_costing"
                numberValue={(v) =>
                  setFreightCostData((prev) => ({ ...prev, rate: String(v) }))
                }
              />
            </div>

            {/* Quantity Input */}
            <div className="lg:col-span-3">
              <NumberInput
                defaultNumber={Number(freightCostData?.totalQty) || undefined}
                placeHolderText="0"
                inputLabel={`Total ${getUnitLabel()}`}
                isRequired
                fieldId="total_quantity"
                numberValue={(v) =>
                  setFreightCostData((prev) => ({
                    ...prev,
                    totalQty: String(v),
                  }))
                }
              />
            </div>
          </div>
        </div>

        {/* --- Actions --- */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setIsFreightCostModalOpen(false)}
            className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors w-full"
          >
            Discard Changes
          </button>

          <ThemeBtn
            btnType="button"
            btnText="Save Freight Details"
            iconsLogo={<LuSaveAll />}
            handleBtnClick={() => {
              handleAddFreightCharge();
              setIsFreightCostModalOpen(false);
            }}
          />
        </div>
      </div>
    </Modal>
  );
};

export default AddFreightChargesForm;
