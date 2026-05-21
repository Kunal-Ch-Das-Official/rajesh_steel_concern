import React from "react";
import type { TypeTenderTabulation } from "../../types/api-response/TypeApiResponse";
import { FiFileText } from "react-icons/fi";
import CostingPdfCard from "./CostingPdfCard";
import { LuCalendarDays, LuFileText, LuHash, LuInfo } from "react-icons/lu";
import { MdProductionQuantityLimits } from "react-icons/md";

interface Props {
  data: TypeTenderTabulation;
}

const TenderPreview: React.FC<Props> = ({ data }) => {
  const lowestQuotation =
    data.othersQuote.length > 0
      ? Math.min(...data.othersQuote.map((q) => Number(q.quotation)))
      : null;

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Header */}
<section className="relative overflow-hidden rounded-4xl bg-linear-to-br from-indigo-100 to-violet-200 shadow-2xl
 shadow-indigo-50/50 p-6 sm:p-10">
  {/* Sublte Decorative Background Gradient */}
  <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-indigo-50/50 blur-3xl" />
  
<div className="relative rounded-3xl  bg-linear-to-br from-indigo-100 to-violet-200 p-8">
  {/* Header Section: Clean & Balanced */}
  <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
          Tender Specification
        </span>
      </div>
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-800">
        {data.itemName}
      </h1>
    </div>

    <a
      href={data.tenderFile.accessUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2.5 rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white transition-all hover:bg-slate-800 active:scale-95"
    >
      <LuFileText className="size-4 opacity-80" />
      <span>View Document</span>
    </a>
  </div>

  {/* Metadata Grid: Minimalist Row Style */}
  <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    
    {/* Tender No */}
    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-white border border-slate-100">
      <div className="flex items-center gap-2 text-slate-400">
        <LuHash className="size-3.5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Tender No.</span>
      </div>
      <p className="text-sm font-medium text-slate-700">{data.tenderNo || "N/A"}</p>
    </div>

    {/* Total Qty */}
    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-white border border-slate-100">
      <div className="flex items-center gap-2 text-slate-400">
        <div className="text-[10px] font-black italic"><MdProductionQuantityLimits /> </div>
        <span className="text-[10px] font-bold uppercase tracking-wider">Total Quantity</span>
      </div>
      <p className="text-sm font-medium text-slate-700">
        {data.consignee.reduce((acc, cum) => acc + Number(cum.quantity), 0).toLocaleString()}
      </p>
    </div>

    {/* Date */}
    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-white border border-slate-100">
      <div className="flex items-center gap-2 text-slate-400">
        <LuCalendarDays className="size-3.5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Tender Date</span>
      </div>
      <p className="text-sm font-medium text-slate-700">
        {data.tenderDate 
          ? new Date(data.tenderDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) 
          : "Not Available"}
      </p>
    </div>

    {/* System ID: Sophisticated ID tag */}
    <div className="flex flex-col gap-1 p-4 rounded-2xl bg-white border border-slate-200 border-dashed">
      <div className="flex items-center gap-2 text-slate-400">
        <LuInfo className="size-3.5" />
        <span className="text-[10px] font-bold uppercase tracking-wider">Reference</span>
      </div>
      <p className="truncate font-mono text-[10px] text-slate-400">
        {data.id}
      </p>
    </div>

  </div>
</div>
</section>

      {/* Quotations */}
      <section className="mt-10 sm:mt-14">
        <h2 className="mb-4 sm:mb-6 text-lg sm:text-xl font-semibold">
          Market Quotations
        </h2>

        <div className="grid gap-4 sm:gap-6">
          {data.othersQuote.map((q, index) => {
            const isLowest = Number(q.quotation) === Number(lowestQuotation);

            return (
              <div
                key={q.id}
                className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl p-4 sm:p-6
                  ${
                    isLowest
                      ? "bg-linear-to-r from-emerald-50 to-teal-50"
                      : "bg-gray-50"
                  }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-medium">
                    {q.companyName}
                  </p>
                  <p className="text-sm text-gray-500">{q.zone}</p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <p
                    className={`text-[clamp(1.25rem,4vw,1.75rem)] font-semibold tabular-nums
                      ${isLowest ? "text-emerald-600" : "text-gray-900"}`}
                  >
                    ₹ {q.quotation}
                  </p>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium
                      ${
                        isLowest
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                  >
                    #{index + 1}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Consignee */}
      <section className="mt-10 sm:mt-14">
        <h2 className="mb-4 sm:mb-6 text-lg sm:text-xl font-semibold">
          Consignee Distribution
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {data.consignee.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl bg-linear-to-br from-blue-50 to-indigo-50 p-4 sm:p-6"
            >
              <p className="text-sm text-gray-500">Location</p>
              <p className="mt-1 text-base sm:text-lg font-medium">
                {c.location}
              </p>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-sm text-gray-500">State</p>
                  <p className="text-gray-700">{c.state}</p>
                </div>

                <div className="text-right">
                  <p className="text-sm text-gray-500">Quantity</p>
                  <p className="text-sm font-semibold text-indigo-600 tabular-nums">
                    {c.quantity}/{c.quantityType}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Costings */}
      {data.costings.length === 0 ? (
        <div className="px-6 py-12">
          <div className="flex flex-col items-center justify-center text-gray-500">
            <FiFileText className="size-8 mb-2 text-gray-400" />
            <p className="text-sm font-medium">
              Tender costings are not available
            </p>
            <p className="text-xs text-gray-400">
              Please create a costing first
            </p>
          </div>
        </div>
      ) : (
        <section className="pt-12">
          <CostingPdfCard costingArray={data.costings} />
        </section>
      )}
    </main>
  );
};

export default TenderPreview;
