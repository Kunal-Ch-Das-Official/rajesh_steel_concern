import { CheckCircle2, Clock, Activity } from "lucide-react";
import React from "react";

interface TypeKeyMileStoneProps {
  startDate: string;
  endDate: string | null;
  calculatedTimelineDate: string;
  totalStages: number;
  processes: Array<{
    id: string;
    stepName: string;
    isFinished: boolean;
    completedAt: string | null;
    createdAt: string | Date
  }>;
}

const KeyMileStone: React.FC<TypeKeyMileStoneProps> = ({
  startDate,
  endDate,
  calculatedTimelineDate,
  totalStages,
  processes,
}) => {
  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  // 1. Check if the entire production is officially finished
  const allStagesRecorded = processes.length === totalStages;
  const allStagesFinished = processes.every((p) => p.isFinished);
  const isFullyComplete =
    allStagesRecorded && allStagesFinished && endDate !== null;

  // 2. Logic for Final Status Colors
  const getStatusTheme = () => {
    if (!isFullyComplete || !endDate)
      return {
        color: "bg-slate-400",
        text: "text-slate-500",
        border: "border-slate-200",
        bg: "bg-slate-50",
        label: "In Progress",
      };

    const end = new Date(endDate).getTime();
    const target = new Date(calculatedTimelineDate).getTime();

    if (end > target)
      return {
        color: "bg-rose-500",
        text: "text-rose-600",
        border: "border-rose-200",
        bg: "bg-rose-50",
        label: "Delayed Completion",
      };
    if (end < target)
      return {
        color: "bg-emerald-500",
        text: "text-emerald-600",
        border: "border-emerald-200",
        bg: "bg-emerald-50",
        label: "Early Completion",
      };
    return {
      color: "bg-blue-600",
      text: "text-blue-600",
      border: "border-blue-200",
      bg: "bg-blue-50",
      label: "On-Time Completion",
    };
  };

  const statusTheme = getStatusTheme();

  const sortedProcesses = [...processes].sort((a, b) => {
  const dateA = new Date(a.createdAt).getTime();
  const dateB = new Date(b.createdAt).getTime();
  return dateA - dateB; // ascending (oldest → newest)
});


  return (
    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-h-[410px] h-full overflow-y-auto custom-scrollbar">
      <div className="flex justify-between items-start mb-10">
        <div>
          <h3 className="font-bold text-md flex items-center gap-2 text-slate-800">
            <Activity size={22} className="text-blue-500" />
            Production Timeline
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Tracking {totalStages} Mandatory Production Stages
          </p>
        </div>
        <div
          className={`w-[100px] py-1 rounded-full border text-[10px] font-bold text-center ${statusTheme.bg} ${statusTheme.text} ${statusTheme.border}`}
        >
          {statusTheme.label}
        </div>
      </div>

      <div className="relative">
        {/* Vertical Track */}
        <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`absolute top-0 w-full transition-all duration-700 ${statusTheme.color}`}
            style={{
              height: `${(processes.length / (totalStages + 1)) * 100}%`,
            }}
          />
        </div>

        <div className="space-y-10">
          {/* Milestone 0: Start */}
          <div className="relative pl-12">
            <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-blue-600 border-[6px] border-white shadow-md z-10 flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-white rounded-full" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Initialization
              </span>
              <p className="text-sm font-bold text-slate-800">
                Production Started
              </p>
              <p className="text-xs text-slate-500">{formatDate(startDate)}</p>
            </div>
          </div>

          {/* Dynamic Process Steps */}
          {sortedProcesses.map((proc, index) => (
            <div key={proc.id} className="relative pl-12">
              <div
                className={`absolute left-0 top-1 w-8 h-8 rounded-full border-[6px] border-white shadow-sm z-10 flex items-center justify-center
                ${
                  proc.isFinished ? "bg-blue-600" : "bg-amber-400 animate-pulse"
                }`}
              >
                {proc.isFinished && (
                  <CheckCircle2 size={12} className="text-white" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Step - {index + 1}
                </span>
                <p className="text-sm font-bold text-slate-800">
                  {proc.stepName}
                </p>
                <p className="text-xs text-slate-500">
                  {proc.completedAt
                    ? `Finished: ${formatDate(proc.completedAt)}`
                    : "In Progress..."}
                </p>
              </div>
            </div>
          ))}

          {/* Milestone: Final Completion (Only shows status based on your conditions) */}
          <div className="relative pl-12">
            <div
              className={`absolute left-0 top-1 w-8 h-8 rounded-full border-[6px] border-white shadow-lg z-10 flex items-center justify-center transition-all
              ${statusTheme.color}`}
            >
              {isFullyComplete ? (
                <CheckCircle2 size={14} className="text-white" />
              ) : (
                <Clock size={12} className="text-white" />
              )}
            </div>
            <div className="flex flex-col">
              <span
                className={`text-[10px] font-black uppercase tracking-widest ${statusTheme.text}`}
              >
                Final Result
              </span>
              <p className="text-sm font-bold text-slate-800">
                {isFullyComplete
                  ? "Production Fully Dispatched"
                  : "Awaiting Final Completion"}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <div
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusTheme.bg} ${statusTheme.text} ${statusTheme.border}`}
                >
                  End: {endDate ? formatDate(endDate) : "Pending"}
                </div>
                <div className="px-2 py-0.5 rounded text-[10px] font-bold border bg-slate-50 text-slate-400 border-slate-200">
                  Target: {formatDate(calculatedTimelineDate)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyMileStone;
