import React, { useEffect, useMemo, useState } from "react";
import { BsTrash } from "react-icons/bs";
import {
  HiOutlineClock,
  HiTrendingDown,
  HiTrendingUp,
  HiOutlineHashtag,
} from "react-icons/hi";
import { TbExternalLink } from "react-icons/tb";
import { AiOutlineFileProtect } from "react-icons/ai";
import { FiEdit } from "react-icons/fi";
import { Link } from "react-router";

// Updated Interface based on your new JSON structure
interface TypeProductionRecordProps {
  id: string;
  purchaseOrderId: string;
  catalogueId: string;
  isFinished: boolean;
  createdAt: string;
  updatedAt: string;
  productCatalogueRef: {
    itemName: string;
    itemMeasurement: string;
  };
  purchaseOrderRel: {
    PONumber: string;
    orderingParty: string;
    currentStatus: string;
  };
  // Keeping these as optional in case they return in future API versions
  plannedQuantity?: number;
  startDate?: string;
  endDate?: string | null;
  requiredTimeline?: number;
  calculatedTimelineDate?: string;
}

interface TypeProductionPortalRowProps {
  data: TypeProductionRecordProps;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const ProductionPortalRow: React.FC<TypeProductionPortalRowProps> = ({
  data,
}) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!data.isFinished) {
      const interval = setInterval(() => {
        setNow(Date.now());
      }, MS_PER_DAY);
      return () => clearInterval(interval);
    }
  }, [data.isFinished]);

  const formatDate = (dateStr: string | undefined | null) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  };

  const statusMetrics = useMemo(() => {
    // Fallback logic if timeline dates are missing from the API
    const start = new Date(data.startDate || data.createdAt).getTime();
    const targetEnd = data.calculatedTimelineDate
      ? new Date(data.calculatedTimelineDate).getTime()
      : null;
    const actualEnd = data.endDate ? new Date(data.endDate).getTime() : null;

    if (!targetEnd) {
      return {
        label: data.purchaseOrderRel.currentStatus.replace("_", " "),
        color: "text-indigo-700 bg-indigo-50 border-indigo-100",
        barColor: "bg-indigo-500",
        icon: <HiOutlineClock />,
        progress: 0,
        meta: "Timeline not set",
      };
    }

    if (data.isFinished && actualEnd) {
      if (actualEnd > targetEnd) {
        return {
          label: "Delayed",
          color: "text-rose-700 bg-rose-50 border-rose-100",
          barColor: "bg-rose-500",
          icon: <HiTrendingDown />,
          progress: 100,
          meta: "Finished after deadline",
        };
      }
      return {
        label: "Completed",
        color: "text-emerald-700 bg-emerald-50 border-emerald-100",
        barColor: "bg-emerald-500",
        icon: <HiTrendingUp />,
        progress: 100,
        meta: "Finished on schedule",
      };
    }

    const totalDays = Math.ceil((targetEnd - start) / MS_PER_DAY);
    const daysElapsed = Math.max(Math.floor((now - start) / MS_PER_DAY), 0);
    const progress = Math.min((daysElapsed / totalDays) * 100, 100);
    const isOverdue = now > targetEnd;

    return {
      label: isOverdue ? "Overdue" : "In Progress",
      color: isOverdue
        ? "text-rose-700 bg-rose-50 border-rose-100"
        : "text-emerald-700 bg-emerald-50 border-emerald-100",
      barColor: isOverdue ? "bg-rose-500" : "bg-emerald-500",
      icon: <HiOutlineClock />,
      progress: isOverdue ? 100 : progress,
      meta: `${Math.max(totalDays - daysElapsed, 0)} days left`,
    };
  }, [data, now]);

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center bg-white border-b border-slate-100 hover:bg-slate-50/60 transition-all px-4 sm:px-6 py-4 w-full overflow-hidden">
      {/* SECTION 1: Product & measurement */}
      <div className="flex-[2.5] min-w-0 w-full sm:w-auto pr-4 mb-3 sm:mb-0">
        <h4
          className="text-sm font-bold text-slate-800 truncate"
          title={data.productCatalogueRef.itemName}
        >
          {data.productCatalogueRef.itemName.trim()}
        </h4>
        <div className="flex flex-wrap gap-2 mt-1.5">
          <span className="text-[10px] font-mono text-slate-600 bg-slate-50 px-1.5 py-0.5 rounded border border-gray-300">
            ID: {data.id.slice(0, 8)}
          </span>
          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
            {data.productCatalogueRef.itemMeasurement}
          </span>
          <span
            className={`sm:hidden text-[9px] px-1.5 py-0.5 font-black uppercase rounded border ${statusMetrics.color}`}
          >
            {statusMetrics.label}
          </span>
        </div>
      </div>

      {/* SECTION 2: Ordering Party & PO Number */}
      <div className="flex-2 hidden md:block px-4 min-w-0">
        <span className="text-sm font-semibold text-slate-600 truncate block">
          {data.purchaseOrderRel.orderingParty}
        </span>
        <div className="flex items-center gap-1 text-slate-500 mt-1">
          <HiOutlineHashtag size={12} className="shrink-0 text-indigo-600" />
          <span className="text-[11px] font-mono">
            {data.purchaseOrderRel.PONumber}
          </span>
        </div>
      </div>

      {/* SECTION 3: Progress / Dates */}
      <div className="flex-3 hidden sm:block px-4 lg:px-6 w-full sm:w-auto">
        <div className="flex justify-between mb-1.5">
          <div className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
            {formatDate(data.startDate || data.createdAt)} →{" "}
            {data.isFinished
              ? formatDate(data.endDate)
              : formatDate(data.calculatedTimelineDate)}
          </div>
          <div
            className={`hidden lg:flex items-center gap-1 px-2 py-0.5 text-[10px] font-black uppercase border rounded ${statusMetrics.color}`}
          >
            {statusMetrics.icon}
            {statusMetrics.label}
          </div>
        </div>

        <div className="relative h-1.5 bg-slate-200 rounded-full overflow-hidden min-w-[100px]">
          <div
            className={`absolute inset-y-0 left-0 transition-all duration-700 ${statusMetrics.barColor}`}
            style={{ width: `${statusMetrics.progress}%` }}
          />
        </div>
        <div className="text-[10px] text-slate-500 mt-1 hidden lg:block">
          {statusMetrics.meta}
        </div>
      </div>

      {/* SECTION 4: Actions */}
      <div className="flex-none sm:flex-[0.8] w-full sm:w-auto flex justify-end items-center gap-1 mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-0 border-slate-50">
        <button
          title="Edit"
          className="p-2 hover:text-indigo-600 rounded-lg text-gray-500 transition-colors"
        >
          <FiEdit size={18} />
        </button>
        <button
          title="Delete"
          className="p-2 hover:text-rose-600 rounded-lg text-gray-500 transition-colors"
        >
          <BsTrash size={18} />
        </button>
        <Link
          to={`/preview-production-record/${data.id}`}
          title="Preview"
          className="p-2 hover:text-amber-600 text-gray-500"
        >
          <TbExternalLink size={20} />
        </Link>
        {!data.isFinished && (
          <Link
            to={`/start-production-process/${data.id}`}
            title="Process"
            className="p-2 hover:text-purple-600 text-gray-500"
          >
            <AiOutlineFileProtect size={18} />
          </Link>
        )}
      </div>
    </div>
  );
};

export default ProductionPortalRow;
