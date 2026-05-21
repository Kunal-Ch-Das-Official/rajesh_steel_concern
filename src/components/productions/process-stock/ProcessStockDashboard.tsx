import React from "react";
import { Package, Activity, Calendar, ArrowRight } from "lucide-react";
import type { TypeProcessAssignStock } from "../../../types/api-response/TypeApiResponse";
import { Link } from "react-router";

interface InventoryDashboardProps {
  processAssignStock: TypeProcessAssignStock[];
}

const StockRow: React.FC<{ stock: TypeProcessAssignStock }> = ({ stock }) => {
  return (
    <div className="group flex flex-col lg:flex-row lg:items-center bg-white border border-slate-200 rounded-2xl p-5 mb-4 transition-all duration-200 hover:border-sky-200 hover:shadow-md">
      {/* 1. Primary Info Section */}
      <div className="flex items-center gap-4 lg:w-1/3">
        <div className="flex-shrink-0 w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-sky-50 transition-colors">
          <Package className="w-6 h-6 text-slate-400 group-hover:text-sky-600" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 leading-tight">
            {stock.rawMaterial.itemName}
          </h3>
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1 mt-1">
            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
              ID: {stock.id.slice(0, 8)}
            </span>
            <span className="flex items-center gap-1 ml-2">
              <Activity className="w-3 h-3" /> Production Linked
            </span>
          </p>
        </div>
      </div>

      {/* 2. Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-6 lg:mt-0 lg:flex-1 lg:ml-8">
        {/* Available Qty */}
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">
            Available Qty
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-semibold text-slate-800">
              {stock.availableQtyNos.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 font-medium">Nos</span>
          </div>
        </div>

        {/* Unit Weight */}
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">
            Unit Weight
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-semibold text-slate-800">
              {stock.rawMaterial.weightPerPcs}
            </span>
            <span className="text-xs text-slate-500 font-medium">Kg/Pc</span>
          </div>
        </div>

        {/* Total Value */}
        <div>
          <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">
            Total Value
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-semibold text-emerald-600">
              ₹
              {(
                stock.availableQtyNos * stock.rawMaterial.ratePerKg
              ).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Assigned Date */}
        <div className="hidden md:block">
          <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">
            Date Assigned
          </p>
          <div className="flex items-center gap-1.5 text-slate-600">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-sm font-medium">
              {new Date(stock.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Action Section */}
      <div className="mt-6 lg:mt-0 flex items-center justify-between lg:justify-end lg:w-32 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-50">
        <Link
          to={`/preview-details/${stock.id}`}
          state={{ stock }} // This sends the data object safely
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 text-white transition-all group/btn hover:scale-105"
        >
          Details
          <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export const ProcessStockDashboard: React.FC<InventoryDashboardProps> = ({
  processAssignStock,
}) => {
  return (
    <div className="bg-[#FDFDFD] p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-8 bg-sky-600 rounded-full" />
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Material Allocation
              </h1>
            </div>
            <p className="text-slate-500 text-sm ml-4">
              Overview of current raw materials assigned to production rows.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end mr-4 hidden sm:flex">
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                Total Items
              </span>
              <span className="text-lg font-bold text-slate-900">
                {processAssignStock.length}
              </span>
            </div>
          </div>
        </header>

        {/* List Section */}
        <div className="space-y-1">
          {processAssignStock.map((stock) => (
            <StockRow key={stock.id} stock={stock} />
          ))}

          {processAssignStock.length === 0 && (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">
                No stock allocations found.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProcessStockDashboard;
