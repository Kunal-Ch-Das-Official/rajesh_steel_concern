import React from "react";
import { CalendarDays, Hash, Clock, FileSpreadsheet } from "lucide-react";
import { Link } from "react-router";
import { GrUpdate } from "react-icons/gr";
import { BsTrash } from "react-icons/bs";
import { MdOutlinePostAdd } from "react-icons/md";
import type { TypeProductionProcessResponse } from "../../../types/api-response/TypeApiResponse";

interface TypeManageAllProductionProcess {
  apiData: TypeProductionProcessResponse[];
  recordId?: string | null;
}

const ManageAllProductionProcess: React.FC<TypeManageAllProductionProcess> = ({
  apiData,
  recordId,
}) => {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusStyles = (status: string) => {
    const styles: Record<string, string> = {
      NOT_STARTED: "bg-slate-100 text-slate-600 border-slate-200 dot-slate-400",
      IN_PROGRESS: "bg-blue-50 text-blue-700 border-blue-100 dot-blue-500",
      PAUSED: "bg-amber-50 text-amber-700 border-amber-100 dot-amber-500",
      COMPLETED:
        "bg-emerald-50 text-emerald-700 border-emerald-100 dot-emerald-500",
    };
    return styles[status] || styles.NOT_STARTED;
  };

  // Logic for showing the "Add New" button
  const canAddNew =
    apiData.length > 0 &&
    Number(apiData[0].consigneeWiseProductionRecord.totalStages) !==
      apiData.length &&
    !apiData[0].consigneeWiseProductionRecord.productionRecordRel.isFinished;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm">
      <div className="w-full flex justify-end">
        {canAddNew ? (
          <Link
            to={`/start-production-process/${recordId}`}
            className="my-6 w-[150px] flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-medium border border-emerald-200 bg-linear-to-br from-emerald-500 to-teal-600 text-white transform transition hover:scale-105 mr-4"
          >
            Add New
            <MdOutlinePostAdd size={20} />
          </Link>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-4 md:px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">
                Production Detail
              </th>
              <th className="px-4 md:px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">
                Purchase Order
              </th>
              <th className="px-4 md:px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">
                Schedule
              </th>
              <th className="px-4 md:px-6 py-4 text-[11px] font-bold text-slate-400 uppercase">
                Status
              </th>
              <th className="px-4 md:px-6 py-4 text-[11px] font-bold text-slate-400 uppercase text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {apiData?.map((process) => {
              // Path update: consigneeWiseProductionRecord -> productionRecordRel -> purchaseOrderRel
              const po =
                process.consigneeWiseProductionRecord?.productionRecordRel
                  ?.purchaseOrderRel;

              const statusStyle = getStatusStyles(process.status);
              const styleParts = statusStyle.split(" ");
              const dotClass =
                styleParts.pop()?.replace("dot-", "bg-") || "bg-slate-400";
              const containerClass = styleParts.join(" ");

              return (
                <tr
                  key={process.id}
                  className="hover:bg-slate-50/30 transition-colors"
                >
              
                  <td className="px-4 md:px-6 py-5 align-top">
                    <div className="font-bold text-slate-900 text-sm md:text-base mb-0.5">
                      {process.stepName}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase border ${
                          process.stepType === "INHOUSE"
                            ? "bg-purple-50 text-purple-600 border-purple-100"
                            : "bg-orange-50 text-orange-600 border-orange-100"
                        }`}
                      >
                        {process.stepType}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Qty: {process.plannedQuantity}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 md:px-6 py-5 align-top">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                      <Hash size={14} className="text-slate-400" />
                      {po?.PONumber || "N/A"}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {po?.orderingParty}
                    </div>
                    {po?.zone && (
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                        {po.zone}
                      </div>
                    )}
                  </td>

                  <td className="px-4 md:px-6 py-5 align-top">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <CalendarDays size={14} className="text-slate-400" />
                      {formatDate(process.expectedDaysTookDate)}
                    </div>
                    <div className="mt-2 w-24 md:w-32 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          process.status === "COMPLETED"
                            ? "bg-emerald-500"
                            : process.status === "IN_PROGRESS"
                              ? "bg-indigo-500"
                              : process.status === "PAUSED"
                                ? "bg-amber-500"
                                : "bg-slate-300"
                        }`}
                        style={{
                          width:
                            process.status === "COMPLETED"
                              ? "100%"
                              : process.status === "IN_PROGRESS"
                                ? "50%"
                                : "0%",
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 uppercase font-bold flex items-center gap-1">
                      <Clock size={10} />
                      {process.expectedDaysTook} Days Limit
                    </div>
                  </td>

                  <td className="px-4 md:px-6 py-5 align-top">
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border shadow-sm ${containerClass}`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                      <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-tight">
                        {process.status.replace("_", " ")}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 md:px-6 py-5 align-top text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        to={`/preview-process-breakdown/${process.id}`}
                        title="Preview"
                        className="text-slate-400 hover:text-amber-600"
                      >
                        <FileSpreadsheet size={18} />
                      </Link>
                      <Link
                        to="/"
                        title="Update"
                        className="text-slate-400 hover:text-indigo-600"
                      >
                        <GrUpdate size={16} />
                      </Link>
                      <Link
                        to="/"
                        title="Remove"
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <BsTrash size={18} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(!apiData || apiData.length === 0) && (
        <div className="py-20 text-center text-slate-400 text-sm">
          No production processes found.
        </div>
      )}
    </div>
  );
};

export default ManageAllProductionProcess;
