import React, { type Dispatch, type SetStateAction } from "react";
import { Box, Loader2, ArrowRight } from "lucide-react";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";

interface TypeAddRawMaterialFormProps {
  setItemName: Dispatch<SetStateAction<string>>;
  ratePerKg: number | undefined;
  setRatePerKg: Dispatch<SetStateAction<number | undefined>>;
  weightPerPcs: number | undefined;
  setWeightPerPcs: Dispatch<SetStateAction<number | undefined>>;
  setInwardCarriageCost: Dispatch<SetStateAction<number>>;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isSubmitting: boolean;
}

const RawMaterialForm: React.FC<TypeAddRawMaterialFormProps> = ({
  setItemName,
  ratePerKg,
  setRatePerKg,
  weightPerPcs,
  setWeightPerPcs,
  setInwardCarriageCost,
  handleSubmit,
  isSubmitting,
}) => {
  return (
    <div className="bg-blue-50/50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl shadow-blue-100 border border-blue-50 overflow-hidden">
        {/* Header: Focused on Blue Aesthetics */}
        <div className="bg-blue-600 px-8 py-12 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <path
                fill="#FFFFFF"
                d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-0.9C87,14.5,81.4,29,73.6,42.2C65.8,55.5,55.8,67.5,43.2,74.8C30.5,82.1,15.3,84.7,0.4,84C-14.4,83.3,-28.9,79.3,-42.1,72.3C-55.3,65.3,-67.2,55.3,-75.1,42.7C-83,30,-86.8,15,-87.3,-0.3C-87.7,-15.5,-84.9,-31.1,-77,-44.4C-69.1,-57.7,-56.1,-68.8,-42,-76C-27.9,-83.2,-13.9,-86.5,0.4,-87.2C14.7,-87.9,29.4,-83.5,44.7,-76.4Z"
                transform="translate(100 100)"
              />
            </svg>
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl mb-4">
              <Box size={32} className="text-white" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
              Raw Material Entry
            </h2>
            <p className="text-blue-100 mt-2 text-sm font-medium">
              Add a single material to inventory
            </p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-white">
          <div className="space-y-5">
            <TextInput
              inputLabel="Item Name"
              defaultText={undefined}
              textValue={setItemName}
              placeHolderText="Enter material name (e.g. Aluminum)"
              isRequired={true}
              fieldId="raw_material_itemName"
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
              <NumberInput
                inputLabel="Rate (per Kg)"
                defaultNumber={ratePerKg}
                numberValue={setRatePerKg}
                placeHolderText="₹ 0.00"
                isRequired={true}
                fieldId="raw_material_ratePerKg"
              />
              <NumberInput
                inputLabel="Weight (per Pcs)"
                defaultNumber={weightPerPcs}
                numberValue={setWeightPerPcs}
                placeHolderText="0.00 kg"
                isRequired={true}
                fieldId="raw_material_weightPerPcs"
              />

              <NumberInput
                inputLabel="Inward Carriage Charges (Pcs)"
                defaultNumber={undefined}
                numberValue={setInwardCarriageCost}
                placeHolderText="2.00"
                isRequired={true}
                fieldId="raw_material_inward_carriage_charges"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 shadow-xl shadow-blue-200"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Saving Material...</span>
              </>
            ) : (
              <>
                <span>Add Material</span>
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </>
            )}
          </button>
        </form>

        <div className="p-6 bg-gray-50 text-center border-t border-gray-100">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
            Database Sync Enabled
          </span>
        </div>
      </div>
    </div>
  );
};

export default RawMaterialForm;
