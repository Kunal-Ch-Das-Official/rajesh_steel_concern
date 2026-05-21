import { useState } from "react";
import {
  Clipboard,
  CheckCircle,
  AlertCircle,
  Hash,
  DollarSign,
  Database,
  Clock,
  Layers,
} from "lucide-react";
import type {
  RawGoodsPurchase,
  StockMovementRecord,
  RawMaterialApiResponse,
} from "../../pages/raw-materials/PreviewRawMaterialPage";

// Refined ID Badge with softer styling
const IDBadge = ({
  id,
  label,
  copiedId,
  onCopy,
}: {
  id: string;
  label: string;
  copiedId: string;
  onCopy: (id: string) => void;
}) => (
  <div className="flex items-center gap-3 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 group transition-all hover:border-blue-200">
    <div className="flex flex-col">
      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
        {label}
      </span>
      <span className="font-mono text-xs text-slate-700 truncate max-w-[120px]">
        {id || "N/A"}
      </span>
    </div>
    <button
      onClick={() => id && onCopy(id)}
      className="text-slate-300 hover:text-blue-500 transition-colors"
      disabled={!id}
    >
      {copiedId === id && id ? (
        <CheckCircle size={14} className="text-emerald-500" />
      ) : (
        <Clipboard size={14} />
      )}
    </button>
  </div>
);

const PreviewRawMaterial = ({ data }: { data: RawMaterialApiResponse }) => {
  const [copiedId, setCopiedId] = useState("");

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 2000);
  };

  // Safely extract nested data
  const rawPurchases = data?.rawGoodsPurchases || [];
  const stockInfo = data?.stock;
  const movements = stockInfo?.movementRecord || [];

  return (
    <div className="bg-[#f8fafc] text-slate-800 min-h-screen font-sans selection:bg-blue-100">
      <div className="max-w-7xl mx-auto">
        {/* 1. ELEGANT HEADER */}
        <header className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-600 font-semibold text-xs uppercase tracking-widest">
              <Layers size={14} />
              Master Material Record
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
              {data?.itemName || "Untitled Material"}
            </h1>
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <IDBadge
                id={data?.id}
                label="Material UID"
                copiedId={copiedId}
                onCopy={copyToClipboard}
              />
              <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-100">
                <AlertCircle size={14} />
                <span className="text-xs font-medium">
                  Pending Production Link
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm min-w-[140px]">
              <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                Rate / KG
              </p>
              <p className="text-2xl font-semibold text-slate-900">
                ₹{data?.ratePerKg ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm min-w-[140px]">
              <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                Weight / PC
              </p>
              <p className="text-2xl font-semibold text-slate-900">
                {data?.weightPerPcs ?? 0}kg
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* LEFT COLUMN: PROCUREMENT & STOCK */}
          <div className="xl:col-span-8 space-y-8">
            {/* 2. REFINED TABLE */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto no-scrollbar p-2">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  <DollarSign size={16} className="text-blue-500" />
                  Procurement Traceability
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-center">
                  <thead>
                    <tr className="bg-slate-50/50 text-[11px] font-semibold text-center text-slate-500 uppercase">
                      <th className="px-2 py-4">Purchase Ref</th>
                      <th className="px-2 py-4">Supplier</th>
                      <th className="px-2 py-4 text-right">Quantity</th>
                      <th className="px-2 py-4 text-right">Total Value</th>
                      <th className="px-2 py-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rawPurchases.length > 0 ? (
                      rawPurchases.map((item: RawGoodsPurchase) => (
                        <tr
                          key={item.id}
                          className="hover:bg-blue-50/30 transition-colors group"
                        >
                          <td className="px-2 py-4 text-left pl-6">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded w-fit">
                                #{item.purchaseOrderId?.slice(0, 8) || "N/A"}...
                              </span>
                            </div>
                          </td>
                          <td className="px-2 py-4">
                            <p className="text-sm font-medium text-slate-700">
                              {item.sellerName || "Direct Purchase"}
                            </p>
                          </td>
                          <td className="px-2 py-4 text-right font-mono text-sm text-slate-600">
                            {item.quantity ?? 0}
                          </td>
                          <td className="px-2 py-4 text-right font-semibold text-slate-900">
                            ₹{(item.totalCost ?? 0).toLocaleString()}
                          </td>
                          <td className="px-2 py-4 text-right text-[11px] text-slate-500">
                            {item.dateOfPurchase
                              ? new Date(
                                  item.dateOfPurchase,
                                ).toLocaleDateString()
                              : "N/A"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-8 text-slate-400 text-sm italic"
                        >
                          No procurement records available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 3. MODERN INVENTORY GRID */}
            <section>
              <div className="flex items-center gap-2 mb-4 px-2">
                <Database size={18} className="text-slate-400" />
                <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  Inventory Reconciliation
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    label: "Perpetual Stock",
                    val: stockInfo?.availableQtyNos ?? 0,
                    unit: "Units",
                    color: "border-emerald-500",
                  },
                  {
                    label: "Mass Equivalent",
                    val: stockInfo?.availableQtyKgs ?? 0,
                    unit: "Kilograms",
                    color: "border-blue-500",
                  },
                  {
                    label: "Last Sync",
                    val: stockInfo?.updatedAt
                      ? new Date(stockInfo.updatedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "--:--",
                    unit: stockInfo?.updatedAt
                      ? new Date(stockInfo.updatedAt).toLocaleDateString()
                      : "No Sync Data",
                    color: "border-slate-400",
                  },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className={`bg-white p-5 rounded-2xl border-t-4 ${stat.color} shadow-sm transition-transform hover:-translate-y-1`}
                  >
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-light text-slate-900">
                      {stat.val}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 font-medium">
                      {stat.unit}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: TIMELINE */}
          <div className="xl:col-span-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm py-6 px-2 sticky top-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  <Clock size={18} className="text-blue-500" /> Movement Trail
                </h3>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-full font-bold">
                  {movements.length} ENTRIES
                </span>
              </div>

              <section className="space-y-8 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {movements.length > 0 ? (
                  movements.map((move: StockMovementRecord) => (
                    <div key={move.id} className="relative pl-10 group">
                      <div className="absolute left-0 top-1 w-9 h-9 bg-white border-2 border-slate-100 rounded-xl flex items-center justify-center z-10 shadow-sm group-hover:border-blue-500 group-hover:bg-blue-50 transition-all duration-300">
                        <Hash
                          size={14}
                          className="text-slate-400 group-hover:text-blue-600"
                        />
                      </div>

                      <div className="flex flex-col bg-slate-50/50 p-3 rounded-xl border border-gray-200 hover:border-slate-300 hover:bg-white transition-all">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[10px] font-mono font-medium text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-100">
                            #{move.id?.slice(0, 12) || "TRX-ID"}
                          </span>
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Clock size={10} />
                            <span className="text-[10px] font-semibold uppercase tracking-tight">
                              {move.createdAt
                                ? `${new Date(move.createdAt).toLocaleDateString()} — ${new Date(
                                    move.createdAt,
                                  ).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}`
                                : "Unknown Time"}
                            </span>
                          </div>
                        </div>

                        <div className="mb-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                              move.typeOfMovement === "NEW_PURCHASE"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {(move.typeOfMovement || "ADJUSTMENT").replace(
                              "_",
                              " ",
                            )}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2 mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                            <div className="flex flex-col">
                              <span className="text-[9px] uppercase font-bold text-slate-400 leading-none">
                                Source
                              </span>
                              <span className="text-xs text-slate-600 font-medium">
                                {move.itemMovedFrom || "Direct Inward"}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <div className="flex flex-col">
                              <span className="text-[9px] uppercase font-bold text-blue-400 leading-none">
                                Destination
                              </span>
                              <span className="text-xs text-slate-900 font-semibold">
                                {move.itemMovedTo || "Main Inventory"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                          <div className="flex gap-4">
                            <div className="flex flex-col">
                              <span className="text-[9px] uppercase text-slate-400 font-bold">
                                Quantity
                              </span>
                              <span className="text-sm font-bold text-slate-800">
                                {(move.movementQtyNos ?? 0).toLocaleString()}{" "}
                                <span className="text-[10px] font-normal text-slate-500">
                                  Units
                                </span>
                              </span>
                            </div>
                            <div className="flex flex-col border-l border-slate-200 pl-4">
                              <span className="text-[9px] uppercase text-slate-400 font-bold">
                                Weight
                              </span>
                              <span className="text-sm font-bold text-slate-800">
                                {Number(data.weightPerPcs) * Number(move.movementQtyNos)}{" "}
                                <span className="text-[10px] font-normal text-slate-500">
                                  Kgs
                                </span>
                              </span>
                            </div>
                          </div>
                          {move.rawPurchaseId && (
                            <div
                              className="bg-white p-1.5 rounded border border-slate-100"
                              title="Linked Purchase Record"
                            >
                              <Database size={12} className="text-slate-300" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="pl-10 text-xs text-slate-400 italic">
                    No movement trail recorded yet.
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewRawMaterial;
