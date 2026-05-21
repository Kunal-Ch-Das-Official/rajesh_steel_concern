import React from "react";
import {
  FiEdit3,
  FiTrash2,
  FiMapPin,
  FiPackage,
  FiCalendar,
  FiArrowUpRight,
} from "react-icons/fi";
import type { TypeConsignee } from "../../types/api-response/TypeApiResponse";
import { Link } from "react-router";

interface TypeTenderDataCard {
  consigneeData: TypeConsignee[];
  handleRemoveConsignee: (id: string) => void 
}

const TenderDataCard: React.FC<TypeTenderDataCard> = ({ consigneeData, handleRemoveConsignee }) => {
  return (
    <div className="flex flex-col gap-6 p-1">
      {consigneeData.map((details, index) => (
        <div
          key={index}
          className="group relative bg-white border border-slate-200/60 rounded-2xl transition-all duration-300 hover:shadow-[0_20px_50px_rgba(0,0,0,0.04)] hover:border-blue-300/50 hover:-translate-y-1 overflow-hidden"
        >
          {/* Header Section: Minimal & Elegant */}
          <div className="flex flex-wrap items-center justify-between px-6 py-4 bg-slate-50/50 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-200 transition-transform group-hover:rotate-6">
                  <FiPackage size={18} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-slate-800 font-bold tracking-tight">
                    Consignee Unit
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 bg-slate-200 text-slate-600 font-bold rounded-full uppercase tracking-tighter">
                    #{details.id.slice(0, 6)}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  Verified Logistics Record
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link to={"/"}
                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit"
              >
                <FiEdit3 size={18} />
              </Link>

              <div className="w-px h-4 bg-slate-200 mx-1"></div>
              <button
              onClick={() => handleRemoveConsignee(details.id)}
                className="p-2 text-slate-400 hover:text-rose-500
                 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Delete"
              >
                <FiTrash2 size={18} />
              </button>
            </div>
          </div>

          {/* Body Section: Bento Style Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {/* Location */}
            <div className="p-6 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                Destination
              </span>
              <div className="flex items-start gap-3">
                <FiMapPin className="text-blue-500 mt-1 shrink-0" />
                <div>
                  <p className="text-slate-900 font-bold text-sm leading-tight">
                    {details.location}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-medium">
                    {details.state}
                  </p>
                </div>
              </div>
            </div>

            {/* Inventory */}
            <div className="p-6 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                Inventory Details
              </span>
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-slate-900 tracking-tighter">
                    {details.quantity}
                  </span>
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    Units
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs font-medium">
                  <span className="text-slate-400">Rate:</span>
                  <span className="text-slate-900">
                    {details.rate ? `$${details.rate}` : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="p-6 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                Timeline
              </span>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                  <FiCalendar size={14} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {new Date(details.createdAt || "").toLocaleDateString(
                      "en-US",
                      { month: "short", day: "numeric" }
                    )}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Created Date
                  </p>
                </div>
              </div>
            </div>

            {/* Association & Quick Link */}
            <div className="p-6 bg-slate-50/30">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                Reference
              </span>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between group/link cursor-pointer">
                  <p className="text-[11px] font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100/50 truncate">
                    {details.tenderId && details.tenderId.slice(0, 12)}...
                  </p>
                  <FiArrowUpRight className="text-slate-300 group-hover/link:text-blue-500 transition-colors" />
                </div>
                <div className={`flex items-center gap-2 mt-1`}>
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${
                      details.purchaseOrderId ? "bg-green-500" : "bg-amber-400"
                    }`}
                  ></div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    {details.purchaseOrderId ? "PO Linked" : "Pending PO"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TenderDataCard;
