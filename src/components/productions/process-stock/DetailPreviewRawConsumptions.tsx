import React, { useMemo } from "react";
import {
  ArrowUpRight,
  Layers,
  History,
  Zap,
  ChevronRight,
  Box,
  Calendar,
  Scale,
  AlertCircle,
} from "lucide-react";
import type { TypeProcessAssignStock } from "../../../types/api-response/TypeApiResponse";
import { useLocation } from "react-router";
import Spinner from "../../../utils/ui/spinner/Spinner";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const DetailPreviewRawConsumptions: React.FC = () => {
  const location = useLocation();
  // Get stock from location state
  const stock = location.state?.stock as TypeProcessAssignStock;
  const isLoading = !stock && location.key !== "default";
  if (!stock) {
    return (
      <div className="p-20 text-center">
        No stock data found. Please navigate from the dashboard.
      </div>
    );
  }

  // 2. Memoized Calculations (Prevents recalculation on re-renders)
  const totalConsumed = useMemo(() => {
    return (
      stock?.consumptions?.reduce((acc, curr) => acc + curr.consumedQty, 0) || 0
    );
  }, [stock]);

  if (isLoading) {
    return <Spinner />;
  }

  // 3. Early return if stock is missing
  if (!stock) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-slate-400">
        <AlertCircle size={48} className="mb-4 opacity-20" />
        <p>Stock data not found.</p>
      </div>
    );
  }

  const pageMetaData = [
    {
      pageName: "Production record", // 👈 no URL → goes back
    },
    {
      pageName: "Preview stocks",
      pageUrl: `/preview-details/${stock.id}`,
    },
  ];

  return (
    <>
      <PrivateBreadCrumb
        pageTitle="Preview Stocks"
        pageDescription="Review assigned raw materials before starting production"
        isHideStatic
        staticTitle="Back"
        pageMeta={pageMetaData}
      />

      <div className="max-w-5xl mx-auto p-4 md:p-8 bg-[#FAFAFA] min-h-screen font-sans text-slate-900 selection:bg-sky-100">
        {/* --- HEADER SECTION --- */}
        <header className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl md:rounded-4xl p-6 md:p-10 mb-8 shadow-sm">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <Box size={140} />
          </div>

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="px-3 py-1 rounded-full bg-sky-50 text-sky-600 text-[10px] font-bold uppercase tracking-widest border border-sky-100">
                Stock ID: {stock.id.slice(0, 8)}
              </span>
              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium bg-slate-50 px-3 py-1 rounded-full">
                <Calendar size={13} />
                Updated {new Date(stock.updatedAt).toLocaleDateString("en-IN")}
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl font-normal tracking-tight text-slate-900 mb-4">
              {stock.rawMaterial.itemName}
            </h1>
            <p className="text-slate-500 text-sm md:text-base max-w-2xl leading-relaxed">
              Real-time material tracking for production line. Monitored across
              <span className="text-slate-900 font-medium">
                {" "}
                {stock.consumptions.length} processing phases
              </span>
              .
            </p>
          </div>

          {/* --- METRICS --- */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
            {[
              {
                label: "Available",
                value: stock.availableQtyNos.toLocaleString(),
                unit: "Nos",
                color: "text-slate-900",
              },
              {
                label: "Unit Weight",
                value: stock.rawMaterial.weightPerPcs,
                unit: "Kg/Pc",
                color: "text-slate-900",
              },
              {
                label: "Consumed",
                value: totalConsumed.toLocaleString(),
                unit: "Nos",
                color: "text-sky-600",
              },
              {
                label: "Net Value",
                value: `₹${(stock.availableQtyNos * stock.rawMaterial.ratePerKg).toLocaleString()}`,
                unit: "",
                color: "text-emerald-600",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-slate-50/40 rounded-2xl p-4 border border-slate-100 hover:bg-white hover:border-sky-100 transition-all duration-300"
              >
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  {item.label}
                </p>
                <div className="flex items-baseline gap-1">
                  <span
                    className={`text-lg md:text-2xl font-semibold ${item.color}`}
                  >
                    {item.value}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    {item.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* --- LOG SECTION --- */}
          <section className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-50 rounded-xl">
                    <History size={20} className="text-amber-600" />
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight">
                    Consumption Activity
                  </h2>
                </div>
              </div>

              <div className="space-y-8">
                {stock.consumptions.length > 0 ? (
                  stock.consumptions.map((entry, idx) => (
                    <div key={entry.id} className="relative flex gap-6 group">
                      {idx !== stock.consumptions.length - 1 && (
                        <div className="absolute left-[19px] top-10 bottom-8 w-px bg-slate-100 group-hover:bg-sky-100 transition-colors" />
                      )}

                      <div
                        className={`z-10 w-10 h-10 rounded-full flex items-center justify-center border-4 border-white shadow-sm shrink-0 text-xs font-bold transition-all duration-300 ${
                          entry.productionProcessRel.stepType === "VENDOR"
                            ? "bg-indigo-500 text-white group-hover:ring-4 ring-indigo-50"
                            : "bg-sky-500 text-white group-hover:ring-4 ring-sky-50"
                        }`}
                      >

                      </div>

                      <div className="flex-1 bg-slate-50/30 hover:bg-white border border-transparent hover:border-slate-100 rounded-2xl p-5 transition-all duration-300">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <h4 className="font-bold text-slate-800 tracking-tight">
                                {entry.productionProcessRel.stepName}
                              </h4>
                              <span
                                className={`text-[9px] px-2 py-0.5 rounded-md font-bold uppercase ${
                                  entry.productionProcessRel.stepType ===
                                  "VENDOR"
                                    ? "bg-indigo-50 text-indigo-600"
                                    : "bg-sky-50 text-sky-600"
                                }`}
                              >
                                {entry.productionProcessRel.stepType}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 font-medium">
                              {new Date(entry.consumedAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}{" "}
                              at{" "}
                              {new Date(entry.consumedAt).toLocaleTimeString(
                                [],
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-0.5">
                                Quantity
                              </p>
                              <p className="text-xl font-bold text-rose-600 leading-none">
                                -{entry.consumedQty}
                                <span className="text-[10px] ml-1 opacity-40">
                                  Nos
                                </span>
                              </p>
                            </div>
                            <ChevronRight
                              className="text-slate-200 group-hover:text-slate-400 transition-colors"
                              size={20}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                      <History className="text-slate-300" />
                    </div>
                    <p className="text-slate-400 text-sm font-medium">
                      No activity recorded for this stock yet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* --- SIDEBAR --- */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 rounded-4xl p-8 text-white relative overflow-hidden group">
              <Zap
                className="absolute -bottom-6 -right-6 text-white/5 group-hover:scale-110 transition-transform duration-700"
                size={160}
              />
              <div className="relative z-10">
                <h3 className="text-lg font-medium mb-8 flex items-center gap-2">
                  <Layers size={18} className="text-sky-400" /> Production
                  Status
                </h3>

                <div className="space-y-8">
                  <div>
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-3">
                      <span>Yield Efficiency</span>
                      <span className="text-sky-400">92%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="w-[92%] h-full bg-linear-to-r from-sky-500 to-indigo-500" />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-800">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-3">
                      Linked Record
                    </p>
                    <button className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group/btn text-left">
                      <span className="text-sm font-mono text-slate-300">
                        #{stock.productionRecordId.slice(0, 12)}
                      </span>
                      <ArrowUpRight
                        size={16}
                        className="text-slate-500 group-hover/btn:text-white transition-colors"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-4xl p-8 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2 uppercase tracking-tighter">
                <Scale size={16} className="text-emerald-500" /> Technical Specs
              </h3>
              <div className="space-y-4">
                {[
                  {
                    label: "Rate / Kg",
                    val: `₹${stock.rawMaterial.ratePerKg}`,
                  },
                  {
                    label: "Weight / Pcs",
                    val: `${stock.rawMaterial.weightPerPcs} Kg`,
                  },
                  {
                    label: "Material Status",
                    val: stock.rawMaterial.isRemoved ? "Deprecated" : "Active",
                    highlight: !stock.rawMaterial.isRemoved,
                  },
                ].map((spec, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center pb-4 border-b border-slate-50 last:border-0 last:pb-0"
                  >
                    <span className="text-xs text-slate-400 font-medium">
                      {spec.label}
                    </span>
                    <span
                      className={`text-xs font-bold ${spec.highlight ? "text-emerald-600" : "text-slate-700"}`}
                    >
                      {spec.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
};

export default DetailPreviewRawConsumptions;
