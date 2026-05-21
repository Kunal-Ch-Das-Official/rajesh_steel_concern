import React, { type Dispatch, type SetStateAction } from "react";
import {
  Settings,
  Users,
  Package,
  Plus,
  Trash2,
  AlertCircle,
  Activity,
  Calendar as CalendarIcon,
  Target,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import TextArea from "../../../utils/ui/form-utils/inputs/TextArea";
import { Calendar } from "primereact/calendar";
import MachineDetailsSuggestion from "../../../utils/ledger-input/MachineDetailsSuggestion";
import FactoryWorkerSuggestion from "../../../utils/ledger-input/FactoryWorkerSuggestion";

// ... (Interfaces remain the same as your snippet)
interface TypeInhouseProductionFormDataState {
  typeOfWork: string;
  dateOfWork: Date | null;
  producedQuantity: number;
  rejection: number;
  totalPlayingHours: number;
  lowProductionReason: string;
  isTeamWork: boolean;
}
type UUID = `${string}-${string}-${string}-${string}-${string}`;
interface LabourRow {
  id: UUID;
  labourId: string;
  machineId: string;
  workingHour: number;
}

interface TypeInhouseProductionFormProps {
  formData: TypeInhouseProductionFormDataState;
  setFormData: Dispatch<SetStateAction<TypeInhouseProductionFormDataState>>;
  labourRows: LabourRow[];
  setLabourRows: Dispatch<SetStateAction<LabourRow[]>>;
  remainingQty: number;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

const InhouseProductionEntryForm: React.FC<TypeInhouseProductionFormProps> = ({
  formData,
  setFormData,
  labourRows,
  setLabourRows,
  remainingQty,
  handleSubmit,
}) => {
  /* ---------------- Calculations ---------------- */
  const netProduced = Math.max(
    0,
    formData.producedQuantity - formData.rejection,
  );
  const totalLabourMins = labourRows.reduce(
    (sum, row) => sum + row.workingHour * 60,
    0,
  );
  const machineMinutes = (formData.totalPlayingHours || 0) * 60;
  const timePerPiece = netProduced > 0 ? machineMinutes / netProduced : 0;
  const rejectionRate =
    formData.producedQuantity > 0
      ? (formData.rejection / formData.producedQuantity) * 100
      : 0;
  const isTimeSynced =
    formData.isTeamWork || Math.abs(machineMinutes - totalLabourMins) <= 1;

  /* ---------------- Handlers ---------------- */
  const handleFieldUpdate = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleLabourRowUpdate = (
    fieldId: string,
    value: any,
    rowId: string,
  ) => {
    setLabourRows((rows) =>
      rows.map((row) =>
        row.id === rowId ? { ...row, [fieldId]: value } : row,
      ),
    );
  };

  const addLabourRow = () => {
    setLabourRows([
      ...labourRows,
      { id: crypto.randomUUID(), labourId: "", machineId: "", workingHour: 0 },
    ]);
  };

  const removeLabourRow = (id: string) => {
    if (labourRows.length > 1)
      setLabourRows(labourRows.filter((row) => row.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 lg:p-10 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">
        {/* HEADER SECTION */}
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Production Entry
            </h1>
            <p className="text-slate-500 mt-1 text-sm">
              Log daily manufacturing output and worker performance.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
            <div className="h-10 w-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <Activity size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 leading-none">
                System Status
              </p>
              <p className="text-sm font-semibold text-emerald-600">
                Live Analytics Active
              </p>
            </div>
          </div>
        </header>

        <form
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          onSubmit={handleSubmit}
        >
          {/* MAIN FORM COLUMN */}
          <div className="lg:col-span-8 space-y-8">
            {/* 1. OPERATION DETAILS CARD */}
            <section className="bg-white rounded-4xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
              <div className="p-2">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
                    <Settings size={22} />
                  </div>
                  <h2 className="text-xl font-bold">Operation Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <TextInput
                      defaultText={undefined}
                      inputLabel="Work Title / Batch Name"
                      textValue={(val) => handleFieldUpdate("typeOfWork", val)}
                      placeHolderText="e.g. Chassis Assembly - Shift A"
                      isRequired={true}
                      fieldId="typeOfWork"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                      <CalendarIcon size={14} /> Date of Work
                    </label>
                    <Calendar
                      value={formData.dateOfWork}
                      onChange={(e) => handleFieldUpdate("dateOfWork", e.value)}
                      placeholder="Select date of work"
                      showIcon
                      className="w-full premium-calendar"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 w-full">
                      {/* 3. Logic Fix: Removed hardcoded 'number' prop so user can type freely */}
                      <NumberInput
                        inputLabel="produced Quantity"
                        defaultNumber={undefined}
                        numberValue={(val) =>
                          handleFieldUpdate("producedQuantity", val)
                        }
                        placeHolderText={`Max: ${Number(remainingQty)}`}
                        isRequired={true}
                        fieldId="producedQuantity"
                      />
                      <p className="text-[10px] text-slate-400 px-1">
                        Max Quantity Limit:{" "}
                        <span className="font-bold text-blue-600">
                          {Number(remainingQty)}
                        </span>{" "}
                        Nos
                      </p>
                    </div>
                    <NumberInput
                      isRequired={true}
                      inputLabel="Rejection"
                      numberValue={(val) => handleFieldUpdate("rejection", val)}
                      placeHolderText="0"
                      fieldId="rejection"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <TextArea
                    defaultText={undefined}
                    isRequired={false}
                    textareaLabel="Production Notes & Low Output Reason"
                    onChange={(val) =>
                      handleFieldUpdate("lowProductionReason", val)
                    }
                    placeHolderText="Any downtime or material issues?"
                    fieldId="lowProductionReason"
                  />
                </div>
              </div>
            </section>

            {/* 2. LABOUR ASSIGNMENT CARD */}
            <section className="bg-white rounded-3xl sm:rounded-4xl shadow-lg sm:shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
              <div className="p-3 sm:p-5">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 sm:p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
                      <Users size={20} className="sm:w-[22px] sm:h-[22px]" />
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold">
                      Labour & Machine Mapping
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={addLabourRow}
                    className="
          cursor-pointer group flex items-center justify-center gap-2
          px-3 py-2 sm:px-4
          text-xs sm:text-sm
          w-full sm:w-auto
          bg-slate-900 text-white
          rounded-lg sm:rounded-xl
          font-medium
          hover:bg-indigo-600
          transition-all
          active:scale-95
        "
                  >
                    <Plus
                      size={16}
                      className="group-hover:rotate-90 transition-transform sm:w-4 sm:h-4 w-3 h-3"
                    />
                    <span className="whitespace-nowrap">Add Entry</span>
                  </button>
                </div>

                {/* Teamwork Toggle */}
                <label className="flex items-center cursor-pointer mb-6 p-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200 w-full sm:w-fit">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={formData.isTeamWork}
                    onChange={(e) =>
                      handleFieldUpdate("isTeamWork", e.target.checked)
                    }
                  />

                  <div
                    className="relative w-11 h-6 bg-slate-200 rounded-full peer-checked:bg-indigo-600
        after:content-[''] after:absolute after:top-0.5 after:left-0.5
        after:bg-white after:border after:border-blue-600 after:rounded-full after:h-5 after:w-5
        after:transition-all peer-checked:after:translate-x-full"
                  ></div>

                  <span className="ml-3 text-sm font-medium text-slate-600">
                    Enable Team Work Mode
                  </span>
                </label>

                {/* Labour Rows */}
                <div className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {[...labourRows].reverse().map((row) => (
                      <motion.div
                        key={row.id}
                        layout
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative p-4 sm:p-5 rounded-2xl bg-white border border-slate-100 hover:border-indigo-200 transition-colors shadow-sm"
                      >
                        {/* Remove button */}
                        <div className="absolute top-3 right-3">
                          <button
                            type="button"
                            onClick={() => removeLabourRow(row.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>

                        {/* Responsive Grid */}
                        <div className="flex flex-col gap-y-1.5">
                          <FactoryWorkerSuggestion
                            inputLabel="Worker Name"
                            placeHolderText="Enter the name of workers"
                            onSelect={(val) =>
                              handleLabourRowUpdate("labourId", val.id, row.id)
                            }
                            isRequired
                            fieldId={`labour-${row.id}`}
                          />

                          <MachineDetailsSuggestion
                            inputLabel="Assigned Machine"
                            onSelect={(val) =>
                              handleLabourRowUpdate("machineId", val.id, row.id)
                            }
                            placeHolderText="Enter name of the machine"
                            isRequired={false}
                            fieldId={`machine-${row.id}`}
                          />

                          <NumberInput
                            placeHolderText="Total Machine Playing Hours"
                            inputLabel="Duration (Hrs)"
                            numberValue={(val) =>
                              handleLabourRowUpdate("workingHour", val, row.id)
                            }
                            isRequired
                            fieldId={`hours-${row.id}`}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT ANALYTICS SIDEBAR (Sticky) */}
          <aside className="lg:col-span-4 space-y-6 sticky top-8">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-200">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Target className="text-indigo-400" size={20} />
                Live Insights
              </h3>

              <div className="space-y-6">
                <div>
                  <NumberInput
                    isRequired={true}
                    placeHolderText="Add Machine Runtime"
                    inputLabel="Total Machine Runtime (Hrs)"
                    numberValue={(val) =>
                      handleFieldUpdate("totalPlayingHours", val)
                    }
                    fieldId="totalPlayingHours"
                  />
                </div>

                <hr className="border-slate-800" />

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                    <p className="text-slate-400 text-xs font-medium uppercase mb-1">
                      Net Units
                    </p>
                    <p className="text-2xl font-bold">{netProduced}</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                    <p className="text-slate-400 text-xs font-medium uppercase mb-1">
                      Rejection
                    </p>
                    <p className="text-2xl font-bold text-red-400">
                      {rejectionRate.toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Time per piece:</span>
                    <span className="font-mono font-bold text-indigo-300">
                      {timePerPiece} mins
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Total Labour:</span>
                    <span className="font-mono font-bold text-indigo-300">
                      {totalLabourMins} mins
                    </span>
                  </div>
                </div>

                {/* Status Indicator */}
                <div
                  className={`p-4 rounded-2xl flex items-start gap-3 transition-colors ${
                    isTimeSynced
                      ? "bg-emerald-500/10 border border-emerald-500/20"
                      : "bg-amber-500/10 border border-amber-500/20"
                  }`}
                >
                  {isTimeSynced ? (
                    <CheckCircle2
                      className="text-emerald-400 shrink-0"
                      size={18}
                    />
                  ) : (
                    <AlertCircle
                      className="text-amber-400 shrink-0"
                      size={18}
                    />
                  )}
                  <div>
                    <p
                      className={`text-sm font-bold ${isTimeSynced ? "text-emerald-400" : "text-amber-400"}`}
                    >
                      {isTimeSynced ? "Time Synchronized" : "Time Mismatch"}
                    </p>
                    <p className="text-[11px] opacity-70 mt-0.5 leading-tight">
                      {isTimeSynced
                        ? "Labour hours match machine runtime perfectly."
                        : "Verify worker hours; they don't align with machine time."}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                >
                  <Package size={20} />
                  Complete Record
                </button>
              </div>
            </div>

            {/* QUICK HELP */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200">
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <FileText size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Helpful Tip
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Use <strong>Team Work Mode</strong> if all assigned workers
                worked the entire duration of the machine runtime. This
                simplifies entry.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};

export default InhouseProductionEntryForm;
