import React from "react";
import { FiFileText } from "react-icons/fi";

const NotAvailableFallback: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 rounded-3xl border-2 border-dashed border-slate-100 bg-slate-50/30">
      {/* Icon Container with soft glow */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-blue-100 blur-2xl rounded-full opacity-40 animate-pulse" />
        <div className="relative flex items-center justify-center size-20 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-300">
          <FiFileText
            size={32}
            className="group-hover:scale-110 transition-transform duration-500"
          />
          {/* Small badge to indicate "none" */}
          <div className="absolute -bottom-1 -right-1 size-6 bg-rose-50 rounded-full border-2 border-white flex items-center justify-center">
            <div className="size-2 bg-rose-400 rounded-full" />
          </div>
        </div>
      </div>

      {/* Text Content */}
      <div className="text-center max-w-xs">
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">
          No Records Found
        </h3>
        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
          We couldn't find any tender documents at the moment. Try adding a new
          one or adjusting your filters.
        </p>
      </div>

      {/* Optional: Call to action if applicable */}
      {/* <button className="mt-6 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
    Add New Tender
  </button> 
  */}
    </div>
  );
};

export default NotAvailableFallback;
