import React from "react";
import {
  FileText,
  Calendar as CalendarIcon,
  ExternalLink,
  CheckCircle2,
  FileSearch,
  CalendarCheck,
  FileX2,
  ArrowRight,
  History,
} from "lucide-react";
import type { TypeInspectionCallData } from "../../../types/api-response/TypeApiResponse";
import { Link } from "react-router";
import { HiDocumentMagnifyingGlass } from "react-icons/hi2";

interface Props {
  orderId: string
  data?: TypeInspectionCallData[];
  isLoading?: boolean;
}

const InspectionCallList: React.FC<Props> = ({ orderId, data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="w-full space-y-4 px-2 sm:px-0">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-32 w-full bg-white/50 animate-pulse rounded-3xl border border-slate-100"
          />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-slate-50/50 rounded-[2.5rem] border border-slate-100 text-center">
        <FileSearch size={28} className="text-slate-300 mb-4" />
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          No Records Found
        </h3>
      </div>
    );
  }

  return (
    /* OUTER CONTAINER: Added a subtle tinted background with rounded corners */
    <section className="w-full mx-auto p-4 sm:p-8 rounded-2xl bg-linear-to-br from-slate-100 via-indigo-50/40 to-white border border-slate-200 shadow-inner">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 px-2">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-white rounded-2xl shadow-sm flex items-center justify-center border border-indigo-100 text-indigo-500">
            <History size={24} />
          </div>
          <div>
            <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] leading-none mb-1">
              Audit Trail
            </h3>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
              Inspection <span className="text-indigo-600">Logs</span>
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm border
         border-slate-200/60 px-4 py-2 rounded-xl shadow-sm">
          <span className="text-xs font-bold text-slate-600 tracking-tight">
            {data.length} Total Calls
          </span>
        </div>
      </div>

      {/* LIST SECTION */}
      <div className="space-y-4">
        {data.map((call) => (
          <article
            key={call.id}
            className="group relative bg-white/70 backdrop-blur-md border border-slate-200 rounded-xl p-5 transition-all duration-500 
                       hover:shadow-[0_20px_50px_-12px_rgba(79,70,229,0.1)] hover:-translate-y-1 hover:bg-white hover:border-indigo-200 
                       flex flex-col md:flex-row gap-5 items-start md:items-center"
          >
            {/* STATUS ACCENT LINE */}
            <div
              className={`absolute left-4 top-1/2 -translate-y-1/2 w-1 h-10 rounded-full transition-all duration-500 group-hover:h-12 
              ${call.callType === "RE_INSPECTION_CALL" ? "bg-amber-400" : "bg-indigo-500"}`}
            />

            {/* ICON & TYPE */}
            <div className="pl-4 shrink-0 flex items-center gap-4">
              <div
                className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-sm transition-transform duration-500 group-hover:scale-110
                ${call.callType === "RE_INSPECTION_CALL" ? "bg-amber-50 text-amber-500" : "bg-indigo-50 text-indigo-600"}`}
              >
                {call.callType === "RE_INSPECTION_CALL" ? (
                  <CalendarCheck size={26} />
                ) : (
                  <FileText size={26} />
                )}
              </div>
            </div>

            {/* MAIN DATA */}
            <div className="flex-1 min-w-0 w-full">
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest border
                    ${call.callType === "RE_INSPECTION_CALL" ? "bg-amber-50 border-amber-100 text-amber-700" : "bg-indigo-50 border-indigo-100 text-indigo-700"}`}
                >
                  {call.callType.replace(/_/g, " ")}
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-400">
                  ID: {call.id.slice(0, 8).toUpperCase()}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-100/50 px-3 py-1.5 rounded-xl text-slate-600">
                  <CalendarIcon size={14} />
                  <span className="text-xs font-bold">
                    {new Date(call.submittedAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {call.isCallUpload && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
                    <CheckCircle2 size={14} strokeWidth={3} />
                    <span className="text-[10px] font-black uppercase">
                      Reported
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* ACTIONS */}
            <div className="w-full md:w-auto flex items-center gap-2 pt-4 md:pt-0 border-t border-slate-100 md:border-0">
              {call.callDocument?.[0] ? (
                <a
                  href={call.callDocument[0].accessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 md:flex-none p-3 rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all border border-transparent hover:border-indigo-100"
                  title="View Document"
                >
                  <ExternalLink size={18} />
                </a>
              ) : (
                <div className="p-3 rounded-xl bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed">
                  <FileX2 size={18} />
                </div>
              )}

              <Link
                to={`/inspection-documents/${call.id}/${orderId}`}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-indigo-600 shadow-lg shadow-indigo-100 transition-all active:scale-95 group/btn"
              >
                <HiDocumentMagnifyingGlass size={18} />
                <span>Manage Call</span>
                <ArrowRight
                  size={14}
                  className="opacity-50 group-hover/btn:translate-x-1 transition-transform"
                />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default InspectionCallList;
