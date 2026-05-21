import React, { useEffect, useRef } from "react";
import { User, ShieldCheck, CheckCircle2 } from "lucide-react";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";
import { Modal } from "../../utils/ui/modals";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { GrUserWorker } from "react-icons/gr";

/* ---------------------------------- TYPES --------------------------------- */

interface TypeLabourDataEditFormProps {
  defaultLabourName?: string;
  defaultPhoneNumber?: string;
  defaultWage?: number;
  defaultFixWageStatus: boolean;

  isLabourEditModalOpen: boolean;
  isEditFixedWage: boolean;

  onClose: () => void;

  setEditLabourName: React.Dispatch<React.SetStateAction<string>>;
  setEditPhoneNumber: React.Dispatch<React.SetStateAction<string>>;
  setEditDailyWage: React.Dispatch<React.SetStateAction<number>>;
  setEditIsFixedWage: React.Dispatch<React.SetStateAction<boolean>>;

  handleUpdateLabourDetails: (
    event: React.FormEvent<HTMLFormElement>
  ) => Promise<void>;
}

/* -------------------------------- COMPONENT ------------------------------- */

const LabourDataEditForm: React.FC<TypeLabourDataEditFormProps> = ({
  defaultLabourName,
  defaultPhoneNumber,
  defaultWage,
  defaultFixWageStatus,

  isLabourEditModalOpen,
  isEditFixedWage,

  onClose,

  setEditLabourName,
  setEditPhoneNumber,
  setEditDailyWage,
  setEditIsFixedWage,

  handleUpdateLabourDetails,
}) => {
  const hasHydratedRef = useRef(false);

  /* --------------------------- HYDRATE FORM STATE -------------------------- */
  useEffect(() => {
    if (!isLabourEditModalOpen) {
      hasHydratedRef.current = false;
      return;
    }

    if (hasHydratedRef.current) return;

    setEditLabourName(defaultLabourName ?? "");
    setEditPhoneNumber(defaultPhoneNumber ?? "");
    setEditDailyWage(defaultWage ?? 0);
    setEditIsFixedWage(defaultFixWageStatus);

    hasHydratedRef.current = true;
  }, [
    isLabourEditModalOpen,
    defaultLabourName,
    defaultPhoneNumber,
    defaultWage,
    defaultFixWageStatus,
    setEditLabourName,
    setEditPhoneNumber,
    setEditDailyWage,
    setEditIsFixedWage,
  ]);

  return (
    <Modal
      isOpen={isLabourEditModalOpen}
      onClose={onClose}
      className="max-w-xl bg-transparent"
    >
      <div className="rounded-[2.5rem] bg-white/70 backdrop-blur-2xl border border-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] p-8 md:p-12 overflow-hidden">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-2">
            <div className="h-11 w-11 rounded-xl bg-linear-to-br from-blue-300 to-blue-500 flex items-center justify-center shadow-lg">
              <User size={20} className="text-white" />
            </div>
            <h1 className="text-3xl font-semibold text-slate-800">
              Update Labour Profile
            </h1>
          </div>
          <p className="text-slate-500 font-medium">
            Modify labour identity and wage configuration
          </p>
        </div>

        <form
          className="space-y-8"
          onSubmit={handleUpdateLabourDetails}
        >
          <TextInput
            inputLabel="Personnel Name"
            defaultText={defaultLabourName}
            textValue={setEditLabourName}
            placeHolderText="Update full name of personnel"
            isRequired
            fieldId="edit_labour_name"
          />

          <TextInput
            inputLabel="Contact Number"
            defaultText={defaultPhoneNumber}
            textValue={setEditPhoneNumber}
            placeHolderText="Update contact number"
            isRequired
            fieldId="edit_labour_phone"
          />

          <div className="flex flex-col md:flex-row gap-6">
            <NumberInput
              defaultNumber={defaultWage}
              inputLabel="₹ Daily Wage"
              numberValue={setEditDailyWage}
              placeHolderText="Update daily wage"
              isRequired
              fieldId="edit_labour_wage"
            />

            {/* Wage Type */}
            <div className="w-full">
              <label className="block mb-2 text-sm font-medium text-gray-600">
                Wage Type
              </label>

              <div
                onClick={() => setEditIsFixedWage((prev) => !prev)}
                className={`h-10 rounded-lg border px-4 flex items-center justify-between cursor-pointer transition-all ${
                  isEditFixedWage
                    ? "bg-emerald-50 border-emerald-500 shadow-lg shadow-emerald-100"
                    : "bg-slate-50 border-slate-300 hover:border-slate-400"
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    size={20}
                    className={
                      isEditFixedWage
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }
                  />
                  <span
                    className={`font-bold text-sm ${
                      isEditFixedWage
                        ? "text-emerald-700"
                        : "text-slate-500"
                    }`}
                  >
                    {isEditFixedWage ? "Fixed Salary" : "Variable Rate"}
                  </span>
                </div>

                <div
                  className={`h-6 w-6 rounded-full flex items-center justify-center ${
                    isEditFixedWage ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                >
                  <CheckCircle2 size={14} className="text-white" />
                </div>
              </div>
            </div>
          </div>

          <ThemeBtn
            btnType="submit"
            btnText="Update Personnel"
            iconsLogo={<GrUserWorker className="text-lg" />}
          />
        </form>
      </div>
    </Modal>
  );
};

export default LabourDataEditForm;
