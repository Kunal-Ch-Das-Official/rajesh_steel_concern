import { LuCalendar, LuPackage, LuUser } from "react-icons/lu";
import type { RawMaterialPurchaseRecord } from "../../types/api-response/TypeApiResponse";

interface Props {
  record: RawMaterialPurchaseRecord;
}

const MaterialDataCard = ({ record }: Props) => {
  // Format dates safely
  const purchaseDate = new Date(record.dateOfPurchase).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
  );

  return (
    <div className="group relative w-full animate-in fade-in zoom-in duration-300">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white py-5 px-2 shadow-sm transition-all hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/5">
        {/* Decorative Side Bar */}
        <div className="absolute left-0 top-0 h-full w-1.5 bg-slate-100 group-hover:bg-blue-600 transition-colors" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Section 1: Identity & Seller */}
          <div className="flex items-center gap-4 min-w-60">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-200">
              <LuPackage size={22} />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  SKU: {record.rawMaterialId.slice(0, 6)}
                </span>
                {record.productionRecordId && (
                  <span className="rounded-md bg-green-50 px-1.5 py-0.5 text-[9px] font-bold text-green-600 uppercase">
                    Allocated
                  </span>
                )}
              </div>
              <h6 className="font-bold text-slate-800 tracking-tight text-sm flex items-center gap-1.5">
                <LuUser size={14} className="text-blue-500" />
                {record.sellerName}
              </h6>
              <p className="text-[11px] text-slate-500 font-medium">
                PO: {record.purchaseOrderId}
              </p>
            </div>
          </div>

          {/* Section 2: Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 border-slate-100 lg:border-x lg:px-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-tight text-slate-400 mb-1">
                Quantity
              </p>
              <p className="text-sm font-extrabold text-slate-700">
                {record.quantity.toLocaleString()}{" "}
                <span className="text-[10px] text-slate-400 font-medium">
                  Units
                </span>
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-tight text-slate-400 mb-1">
                Total Cost
              </p>
              <p className="text-sm font-extrabold text-emerald-600">
                ₹
                {record.totalCost.toLocaleString(undefined, {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-tight text-slate-400 mb-1">
                Unit Price
              </p>
              <p className="text-sm font-bold text-slate-600">
                ₹ {(record.totalCost / record.quantity).toFixed(0)}
              </p>
            </div>

            <div className="hidden md:block">
              <p className="text-[10px] font-bold uppercase tracking-tight text-slate-400 mb-1">
                Purchase Date
              </p>
              <p className="text-sm font-bold text-slate-600 flex items-center gap-1.5 w-full">
                <LuCalendar size={14} className="text-slate-400" />
                {purchaseDate}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaterialDataCard;
