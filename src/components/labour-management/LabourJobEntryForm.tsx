import React, { type Dispatch, type SetStateAction } from "react";
import { Calendar } from "primereact/calendar";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";
import TextArea from "../../utils/ui/form-utils/inputs/TextArea";
import FactoryWorkerSuggestion from "../../utils/ledger-input/FactoryWorkerSuggestion";

interface TypeLabourJobEntryFormProps {
  labourId: string;
  setLabourId: Dispatch<SetStateAction<string>>;
  setWorkingHour: Dispatch<SetStateAction<number>>;
  dateOfWork: Date | null;
  setDateOfWork: Dispatch<SetStateAction<Date | null>>;
  setTaskType: Dispatch<SetStateAction<string>>;
  handleSubmit: React.FormEventHandler<HTMLFormElement>;
  handleClearForm: () => void;
}

const LabourJobEntryForm: React.FC<TypeLabourJobEntryFormProps> = ({
  labourId,
  setLabourId,
  setWorkingHour,
  dateOfWork,
  setDateOfWork,
  setTaskType,
  handleSubmit,
  handleClearForm,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          {/* Header Section */}
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-xl font-semibold text-slate-800">
              General Labour Job Entry
            </h2>
            <p className="text-slate-500 mt-1 text-sm">
              Log daily production hours and worker tasks with precision.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Worker Selection */}
            <div className="w-full">
              <FactoryWorkerSuggestion
                inputLabel="Worker Name"
                placeHolderText="Search for worker by name or ID..."
                onSelect={(val) => setLabourId(val.id)}
                isRequired
                fieldId={`labour-${labourId}`}
              />
            </div>

            {/* Responsive Row: Hours and Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="w-full">
                <NumberInput
                  defaultNumber={undefined}
                  inputLabel="Working Hours"
                  numberValue={setWorkingHour}
                  placeHolderText="0.00"
                  isRequired={true}
                  fieldId="working_hours_field"
                />
              </div>

              <div className="w-full mt-0 md:mt-[7px]">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date of Work <span className="text-rose-500">*</span>
                </label>
                <Calendar
                  value={dateOfWork}
                  onChange={(e) => setDateOfWork(e.value as Date | null)}
                  showIcon
                  dateFormat="dd/mm/yy"
                  placeholder="Select Date"
                  className="w-full"
                />
              </div>
            </div>

            {/* Task Description */}
            <div className="w-full">
              <TextArea
                textareaLabel="Task Description"
                defaultText={undefined}
                onChange={setTaskType}
                placeHolderText="Provide a detailed description of the work performed..."
                isRequired={false}
                fieldId="task_type_field"
              />
            </div>

            {/* Form Footer */}
            <div className="pt-4 mt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClearForm}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
              >
                Clear Form
              </button>

              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Confirm & Save Entry
              </button>
            </div>
          </form>
        </div>

        {/* Footer Text */}
        <p className="text-center text-slate-400 text-xs mt-6">
          All entries are timestamped and logged for audit purposes.
        </p>
      </div>
    </div>
  );
};

export default LabourJobEntryForm;
