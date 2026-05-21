import React, { type Dispatch, type SetStateAction } from "react";
import { User, ShieldCheck, CheckCircle2 } from "lucide-react";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";
import { Modal } from "../../utils/ui/modals";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { GrUserWorker } from "react-icons/gr";

interface TypeLabourEntryFormProps {
  isLabourAddModalOpen: boolean;
  isFixedWage: boolean;
  setIsLabourAddModalOpen: Dispatch<SetStateAction<boolean>>;
  setLabourName: Dispatch<SetStateAction<string>>;
  setPhoneNumber: Dispatch<SetStateAction<string>>;
  setDailyWage: Dispatch<SetStateAction<number>>;
  setIsFixedWage: Dispatch<SetStateAction<boolean>>;
  handleSubmitLabourDetails: (
    event: React.FormEvent<HTMLFormElement>
  ) => Promise<void>;
}

const LabourEntryForm: React.FC<TypeLabourEntryFormProps> = ({
  isLabourAddModalOpen,
  isFixedWage,
  setIsLabourAddModalOpen,
  setLabourName,
  setPhoneNumber,
  setDailyWage,
  setIsFixedWage,
  handleSubmitLabourDetails,
}) => {
  return (
    <Modal
      isOpen={isLabourAddModalOpen}
      onClose={() => setIsLabourAddModalOpen((prev) => !prev)}
      className="max-w-xl bg-transparent"
    >
      <div className=" rounded-[2.5rem] bg-white/70 backdrop-blur-2xl border border-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] p-8 md:p-12 overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute -top-32 -right-32 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-72 h-72 bg-emerald-200/40 rounded-full blur-3xl" />

        {/* Header */}
        <div className="relative mb-10">
          <div className="flex items-center gap-4 mb-2">
            <div className="h-11 w-11 rounded-xl bg-linear-to-br from-blue-300 to-blue-500 flex items-center justify-center shadow-lg">
              <User size={20} className="text-white" />
            </div>
            <h1 className="text-3xl font-semibold text-slate-800">
              Labour Profile
            </h1>
          </div>
          <p className="text-slate-500 font-medium">
            Enter labour identity and wage configuration
          </p>
        </div>

        {/* Form */}
        <form
          className="relative space-y-8"
          onSubmit={handleSubmitLabourDetails}
        >
          {/* Name */}
          <div className="w-full">
            <TextInput
              inputLabel="Personnel Name"
              defaultText={undefined}
              textValue={setLabourName}
              placeHolderText="Enter full name of personnel"
              isRequired={true}
              fieldId="add_labour_name"
            />
          </div>

          {/* Phone */}
          <div className="w-full">
            <TextInput
              inputLabel="Contact Number"
              defaultText={undefined}
              textValue={setPhoneNumber}
              placeHolderText="Enter contact no of personnel"
              isRequired={true}
              fieldId="add_labour_phone_number"
            />
          </div>

          {/* Wage */}

          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-full">
              <NumberInput
                defaultNumber={undefined}
                inputLabel="₹ Daily Wage"
                numberValue={setDailyWage}
                placeHolderText="Add daily wage of personnel"
                isRequired={true}
                fieldId="personnel_daily_wage"
              />
            </div>

            {/* Wage Type */}
            <div className="w-full">
              <label className="block mb-2 text-sm font-medium text-gray-600">
                Wage Type
              </label>
              <div
                onClick={() => setIsFixedWage((prev) => !prev)}
                className={`h-10 rounded-lg border px-4 flex items-center justify-between cursor-pointer transition-all ${
                  isFixedWage === true ? "border-green-500" : "border-gray-400"
                }
                  ${
                    isFixedWage === true
                      ? "bg-emerald-50 border-emerald-500 shadow-lg shadow-emerald-100"
                      : "bg-slate-50 border-slate-300 hover:border-slate-300"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    size={20}
                    className={
                      isFixedWage ? "text-emerald-600" : "text-slate-400"
                    }
                  />
                  <span
                    className={`font-bold text-sm ${
                      isFixedWage ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {isFixedWage ? "Fixed Salary" : "Variable Rate"}
                  </span>
                </div>

                <div
                  className={`h-6 w-6 rounded-full flex items-center justify-center ${
                    isFixedWage ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                >
                  <CheckCircle2 size={14} className="text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Submit */}

          <ThemeBtn
            btnType="submit"
            handleBtnClick={undefined}
            btnText="Add Personnel"
            iconsLogo={<GrUserWorker className="text-lg" />}
          />
        </form>

        {/* Footer */}
        <p className="mt-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          Secure workforce data • ERP Module
        </p>
      </div>
    </Modal>
  );
};

export default LabourEntryForm;
