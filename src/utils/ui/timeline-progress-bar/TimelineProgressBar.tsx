import React, { useState, useEffect, useMemo } from "react";
import {
  HiOutlineClock,
  HiCheckCircle,
  HiExclamationCircle,
} from "react-icons/hi";

interface TimelineProgressBarProps {
  startDate: string | Date; // The date the process started
  timelineDays: number; // Duration in days (e.g., 30, 20)
  isCompleted: boolean; // Boolean to force "Finished" state
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const TimelineProgressBar: React.FC<TimelineProgressBarProps> = ({
  startDate,
  timelineDays,
  isCompleted,
}) => {
  const [now, setNow] = useState(() => Date.now());

  // Update "now" daily to refresh progress
  useEffect(() => {
    if (!isCompleted) {
      const interval = setInterval(() => {
        setNow(Date.now());
      }, MS_PER_DAY);
      return () => clearInterval(interval);
    }
  }, [isCompleted]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  };

  const statusMetrics = useMemo(() => {
    const start = new Date(startDate).getTime();
    // Calculate the target end date based on timelineDays
    const targetEnd = start + timelineDays * MS_PER_DAY;
    const targetEndDateObj = new Date(targetEnd);

    // 1. COMPLETED STATE (Overriding everything)
    if (isCompleted) {
      return {
        label: "Completed",
        color: "text-emerald-700 bg-emerald-50 border-emerald-100",
        barColor: "bg-emerald-500",
        icon: <HiCheckCircle />,
        progress: 100,
        meta: "Task finished successfully",
        targetDateLabel: formatDate(targetEndDateObj),
      };
    }

    // 2. ACTIVE PROGRESS CALCULATIONS
    const daysElapsed = Math.max(Math.floor((now - start) / MS_PER_DAY), 0);
    const progress = Math.min((daysElapsed / timelineDays) * 100, 100);
    const isOverdue = now > targetEnd;

    // Logic: Become red/orange when close to delivery (>= 70%) or overdue
    const isWarning = progress >= 70 && progress < 100;

    return {
      label: isOverdue
        ? "Overdue"
        : isWarning
          ? "Near Deadline"
          : "In Progress",
      color: isOverdue
        ? "text-rose-700 bg-rose-50 border-rose-100"
        : isWarning
          ? "text-orange-700 bg-orange-50 border-orange-100"
          : "text-blue-700 bg-blue-50 border-blue-100",
      barColor: isOverdue
        ? "bg-rose-600"
        : isWarning
          ? "bg-orange-500"
          : "bg-blue-500",
      icon: isOverdue ? <HiExclamationCircle /> : <HiOutlineClock />,
      progress: progress,
      meta: isOverdue
        ? `${Math.abs(Math.floor((now - targetEnd) / MS_PER_DAY))} days late`
        : `${Math.max(timelineDays - daysElapsed, 0)} days remaining`,
      targetDateLabel: formatDate(targetEndDateObj),
    };
  }, [startDate, timelineDays, isCompleted, now]);

  return (
    <div className="w-full max-w-md py-2">
      <div className="flex justify-between items-end mb-2">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
            Timeline Period
          </span>
          <span className="text-xs font-bold text-slate-600">
            {formatDate(new Date(startDate))} — {statusMetrics.targetDateLabel}
          </span>
        </div>

        <div
          className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-black uppercase border rounded-md shadow-sm ${statusMetrics.color}`}
        >
          {statusMetrics.icon}
          {statusMetrics.label}
        </div>
      </div>

      {/* Progress Bar Track */}
      <div className="relative h-2 bg-slate-200 rounded-full overflow-hidden border border-slate-100">
        <div
          className={`absolute inset-y-0 left-0 transition-all duration-1000 ease-out ${statusMetrics.barColor}`}
          style={{ width: `${statusMetrics.progress}%` }}
        />
      </div>

      <div className="flex justify-between items-center mt-1.5">
        <span className="text-[10px] font-medium text-slate-500 italic">
          {statusMetrics.meta}
        </span>
        <span className="text-[10px] font-bold text-slate-400">
          {Math.round(statusMetrics.progress)}%
        </span>
      </div>
    </div>
  );
};

export default TimelineProgressBar;
