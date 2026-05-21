import React, { useState } from "react";
import {
  BarChart3,
  ArrowUpRight,
  Package,
  AlertTriangle,
  History,
  Search,
  Download,
  ArrowRightLeft,
  Calendar,
  Layers,
  Inbox,
  CalendarDays,
  Ruler,
  Weight,
} from "lucide-react";

import type { TypeProductCatalogue } from "../../types/api-response/TypeApiResponse";

export interface TypePreviewProductProps {
  item: TypeProductCatalogue;
}

const PreviewProduct: React.FC<TypePreviewProductProps> = ({ item }) => {
  const stock = item.currentStockRef;
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHistory =
    stock.activityHistory?.filter(
      (act) =>
        (act.itemMovedFrom?.toLowerCase().includes(searchTerm.toLowerCase()) ??
          false) ||
        (act.itemMovedTo?.toLowerCase().includes(searchTerm.toLowerCase()) ??
          false),
    ) ?? [];

  return (
    <section className="min-h-screen bg-[#F8FAFC] p-3 md:p-6 lg:p-8 font-sans antialiased text-slate-900">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <section id="product_details">
          {/* ASIDE: PRODUCT DETAILS */}
          <section className="relative flex flex-col gap-8 rounded-none bg-white px-6 py-8 xl:flex-row justify-center sm:px-10">
            {/* Image */}

            <div className="h-full xl:sticky xl:top-28 w-full max-w-sm shrink-0 overflow-hidden rounded-xl bg-gray-100 mx-auto">
              <img
                src={item.itemPhoto.accessUrl}
                alt={item.itemName}
                className="h-full w-full object-contain "
              />

              {/* Measurement overlay */}
              <div className="relative overflow-hidden rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-hover hover:shadow-md">
                {/* ... other content ... */}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {/* Measurement Badge */}
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700 ring-1 ring-inset ring-blue-700/10">
                    <Ruler className="h-3.5 w-3.5" />
                    {item.itemMeasurement}
                  </div>

                  {/* Weight Badge */}
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700 ring-1 ring-inset ring-amber-700/10">
                    <Weight className="h-3.5 w-3.5" />
                    <span>
                      Weight:{" "}
                      <span className="text-amber-900">{item.itemWeight} / Kg's</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {/* Content */}

            <div className="flex min-w-0 flex-1 flex-col">
              {/* Title */}

              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                {item.itemName}
              </h1>

              {/* Meta */}

              <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                <CalendarDays className="h-4 w-4" />
                Produced on{" "}
                {new Date(item.createdAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>

              {/* Divider */}
              <div className="my-6 h-px w-full bg-linear-to-r from-transparent via-gray-200 to-transparent" />
              {/* Rich Description */}

              <article
                className="prose prose-sm max-w-none prose-headings:font-semibold prose-headings:text-gray-900 prose-p:text-gray-600 prose-li:text-gray-600 prose-strong:text-gray-800 prose-ul:pl-4"
                dangerouslySetInnerHTML={{ __html: item.itemDescription }}
              />
            </div>
          </section>
        </section>

        {/* TOP SECTION: ANALYTICS OVERVIEW */}
        <header className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 transition-all hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
                <Package className="h-6 w-6" />
              </div>
              <span className="flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                <ArrowUpRight className="h-3 w-3 mr-1" /> ACTIVE
              </span>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">
              Total Stock
            </h3>
            <p className="text-3xl font-black tracking-tight mt-1 text-slate-900">
              {stock.availableQtyNos?.toLocaleString() ?? 0}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 transition-all hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">
              Total Rejections
            </h3>
            <p className="text-3xl font-black tracking-tight mt-1 text-slate-900">
              {stock.totalRejectedQty?.toLocaleString() ?? 0}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 transition-all hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
                <History className="h-6 w-6" />
              </div>
              <div className="h-6 w-16 bg-slate-50 rounded flex items-end gap-0.5 p-1 overflow-hidden">
                <div className="flex-1 h-[30%] bg-amber-200 rounded-sm" />
                <div className="flex-1 h-[60%] bg-amber-300 rounded-sm" />
                <div className="flex-1 h-full bg-amber-500 rounded-sm" />
              </div>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">
              Log Entries
            </h3>
            <p className="text-3xl font-black tracking-tight mt-1 text-slate-900">
              {stock.activityHistory?.length?.toLocaleString() ?? 0}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 transition-all hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <BarChart3 className="h-6 w-6" />
              </div>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">
              Catalogue Id
            </h3>
            <p className="text-lg font-mono font-bold tracking-tight mt-2 text-slate-700 truncate">
              #{item.id?.split("-")[0].toUpperCase()}
            </p>
          </div>
        </header>

        {/* LEDGER SECTION (Priority on mobile) */}
        <main className="lg:col-span-8 flex flex-col bg-white rounded-4xl border border-slate-200 shadow-sm overflow-hidden lg:h-[calc(100vh-280px)]">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white sticky top-0 z-20">
            <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2 uppercase tracking-tight">
              Stock Ledger{" "}
              <span className="text-xs font-medium text-slate-400 normal-case">
                / Movement History
              </span>
            </h2>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48 lg:w-64 transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 sm:block hidden">
                <Download className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto custom-scrollbar">
            {filteredHistory.length > 0 ? (
              <table className="w-full text-left border-separate border-spacing-0">
                <thead className="sticky top-0 bg-white/95 backdrop-blur-md z-10">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                      Date
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                      Flow Path
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 text-right">
                      Quantity
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredHistory.map((activity) => (
                    <tr
                      key={activity.id}
                      className="hover:bg-slate-50/80 transition-all group"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-white transition-colors">
                            <Calendar className="h-4 w-4 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-700">
                              {new Date(
                                activity.createdAt,
                              ).toLocaleDateString()}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono uppercase">
                              {new Date(activity.createdAt).toLocaleTimeString(
                                [],
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-800">
                              {activity.itemMovedFrom}
                            </span>
                            <div className="flex items-center gap-2 my-1">
                              <ArrowRightLeft className="h-3 w-3 text-blue-400" />
                              <span className="text-[9px] font-black text-blue-500 uppercase px-1.5 py-0.5 bg-blue-50 rounded">
                                {activity.activityType?.replace("_", " ")}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-slate-500">
                              {activity.itemMovedTo}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900 rounded-lg text-sm font-black text-white shadow-sm">
                          <Layers className="h-3 w-3 text-slate-400" />
                          {activity.activityQtyNos?.toLocaleString()}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center">
                <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <Inbox className="h-10 w-10 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-700">
                  No ledger entries found
                </h3>
                <p className="text-sm text-slate-400 max-w-xs mx-auto mt-2">
                  We couldn't find any movement records. Try adjusting your
                  search or filters.
                </p>
                <button
                  onClick={() => setSearchTerm("")}
                  className="mt-6 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold transition-colors"
                >
                  Clear Search
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </section>
  );
};

export default PreviewProduct;
