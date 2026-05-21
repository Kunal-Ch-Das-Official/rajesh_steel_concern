import { Link } from "react-router-dom";
import { Hash, Truck, ChevronDown, ChevronUp, Plus, Mail } from "lucide-react";
import { useState, useMemo, useEffect } from "react";

/* --- UPDATED INTERFACES TO MATCH API --- */

export interface ProductionData {
  id: string;
  stepNo: number; // Added from JSON
  stepName: string;
  stepType: "INHOUSE" | "VENDOR" | string;
  status: string;
  plannedQuantity: number;
  startedAt: string;
  expectedDaysTookDate: string;
  expectedDaysTook: number;
  maxCompletionLimit: number;
  inhouseProductionRel: any;
  vendorProductionRel?: any;
  // UPDATED: Nested structure from your new API response
  consigneeWiseProductionRecord: {
    id: string;
    location: string;
    productionRecordRel: {
      purchaseOrderRel: {
        orderingParty: string;
        zone: string;
        PONumber: string;
      };
    };
  };
}

// ... [LogisticsMetrics, TypeReceivedFromVendor, TypeSentRecord, VendorProductionRel stay the same]

/* --- SUB-COMPONENT: SENT RECORD ROW (Unchanged logic) --- */
const SentRecordRow = ({
  record,
  productionId,
  processId,
}: {
  record: any;
  productionId?: string;
  processId: string;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const totalReceivedForRecord =
    record.receipts?.reduce(
      (acc: any, curr: any) => acc + (curr.receivedQty || 0),
      0,
    ) || 0;

  const percentage = Math.min(
    (totalReceivedForRecord / record.sentQty) * 100,
    100,
  );
  const isFullyReceived = totalReceivedForRecord >= record.sentQty;

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });

  return (
    <>
      <tr
        className={`group transition-colors border-b border-slate-50 ${
          isExpanded ? "bg-blue-50/40" : "hover:bg-slate-50/50"
        }`}
      >
        <td className="px-6 py-5 align-top">
          <div className="flex items-center gap-3">
            <div
              onClick={() => setIsExpanded(!isExpanded)}
              className="cursor-pointer p-1.5 rounded-md text-slate-700 hover:bg-white hover:shadow-sm hover:text-blue-500 transition-all font-bold"
            >
              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </div>
            <div>
              <div className="font-bold text-slate-700 text-sm">
                {formatDate(record.sentDate)}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                #{record.id.slice(-6).toUpperCase()}
              </div>
            </div>
          </div>
        </td>

        <td className="px-6 py-5 align-top">
          <div className="text-sm font-medium text-slate-700">
            {record.transportProvider}
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-slate-500 text-xs">
            <Truck size={12} />
            <span className="uppercase tracking-wider font-semibold">
              {record.truckNumber}
            </span>
          </div>
        </td>

        <td className="px-6 py-5 align-top w-1/4">
          <div className="flex justify-between items-end mb-1">
            <span className="text-xs font-semibold text-slate-500">
              {totalReceivedForRecord.toLocaleString()} /{" "}
              {record.sentQty.toLocaleString()}
            </span>
            <span
              className={`text-[10px] font-bold ${isFullyReceived ? "text-emerald-600" : "text-blue-600"}`}
            >
              {percentage.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-slate-300 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isFullyReceived ? "bg-emerald-500" : "bg-blue-500"}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </td>

        <td className="px-6 py-5 align-middle text-right">
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide border transition-all ${
                record.receipts.length > 0
                  ? "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  : "bg-slate-50 border-transparent text-slate-400"
              }`}
            >
              {record.receipts.length} Logs
            </button>

            {!isFullyReceived && (
              <Link
                to={`/goods-receive-record/vendor/${productionId}/${record.id}/${processId}/${record.sentQty}`}
                className="cursor-pointer flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-blue-600 transition-all shadow-lg"
              >
                <Plus size={14} /> Receive
              </Link>
            )}
          </div>
        </td>
      </tr>
      {/* Receipts table logic omitted for brevity, remains the same as your source */}
    </>
  );
};

/* --- MAIN COMPONENT: VENDOR SPLIT VIEW --- */
const VendorSplitView = ({ data }: { data: ProductionData }) => {
  const [today, setToday] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setToday(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Safely extract nested PO info
  const poInfo =
    data.consigneeWiseProductionRecord?.productionRecordRel?.purchaseOrderRel;

  const metrics = data.vendorProductionRel?.metrics || {
    totalSentQty: 0,
    totalReceivedQty: 0,
    totalRejectedQty: 0,
    totalHandledQty: 0,
    pendingQty: 0,
    derivedStatus: "PENDING_DISPATCH",
  };

  const displayPending = Math.max(
    0,
    metrics.totalSentQty - metrics.totalReceivedQty,
  );

  const timeMetrics = useMemo(() => {
    if (!data.vendorProductionRel) return null;
    const expected = new Date(data.vendorProductionRel.calculateExpectedDate);
    const todayMid = new Date(today);
    todayMid.setHours(0, 0, 0, 0);
    const isClosed = metrics.derivedStatus === "CLOSED";

    return {
      isDelayed: todayMid > expected && !isClosed,
      isClosed,
      diffDays: Math.ceil(
        (expected.getTime() - todayMid.getTime()) / (1000 * 60 * 60 * 24),
      ),
    };
  }, [data.vendorProductionRel, today, metrics]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Top Section: PO Details & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Vendor Card */}
        <div className="lg:col-span-4 bg-white p-6 rounded-4xl border border-slate-200/60 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Hash size={14} className="text-blue-500" />
                Step {data.stepNo || "N/A"} Details
              </h3>
              <div
                className={`px-3 py-1 rounded-full text-[10px] font-bold border text-center ${
                  timeMetrics?.isDelayed
                    ? "bg-red-50 text-red-600 border-red-100"
                    : metrics.derivedStatus === "CLOSED"
                      ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                      : "bg-blue-50 text-blue-600 border-blue-100"
                }`}
              >
                {metrics.derivedStatus.replace("_", " ")}
              </div>
            </div>
            {data.vendorProductionRel ? (
              <div className="space-y-3">
                <div className="text-xl font-bold text-slate-800 tracking-tight">
                  {data.vendorProductionRel.vendorRef.fullName}
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-tighter">
                    Ordering Party: {poInfo?.orderingParty}
                  </span>
                  <div className="flex items-center gap-2 text-slate-500">
                    <Mail size={14} className="opacity-60" />
                    <span className="text-xs font-medium">
                      {data.vendorProductionRel.vendorRef.emailId}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-400 italic text-sm">
                No vendor assigned
              </div>
            )}
          </div>
          <div className="mt-6 pt-6 border-t border-slate-50 grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                PO Number
              </span>
              <p className="text-sm font-semibold text-slate-700">
                {poInfo?.PONumber || "N/A"}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                Location
              </span>
              <p className="text-sm font-semibold text-slate-700">
                {data.consigneeWiseProductionRecord?.location}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          <StatBox label="Target" value={data.plannedQuantity} theme="blue" />
          <StatBox
            label="Total Sent"
            value={metrics.totalSentQty}
            theme="slate"
          />
          <StatBox
            label="Received"
            value={metrics.totalReceivedQty}
            theme="emerald"
          />
          <StatBox
            label="Rejected"
            value={metrics.totalRejectedQty}
            theme="rose"
          />
          <StatBox
            label="In Transit"
            value={displayPending}
            theme={displayPending === 0 ? "slate" : "orange"}
          />
        </div>
      </div>

      {/* Shipment Table Section */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl overflow-hidden">
        <div className="px-6 md:px-10 py-8 border-b border-slate-50 bg-linear-to-r from-white to-slate-50/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-4 bg-blue-600 rounded-2xl shadow-lg text-white">
              <Truck size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                Outbound Shipments
              </h3>
              <p className="text-sm text-slate-400 font-medium mt-1">
                Dispatched to vendor for: {data.stepName}
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="px-8 py-5 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                  Shipment Timeline
                </th>
                <th className="px-8 py-5 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                  Logistics Detail
                </th>
                <th className="px-8 py-5 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                  Fulfillment
                </th>
                <th className="px-8 py-5 text-right text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                  Control
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.vendorProductionRel?.sent?.length ? (
                data.vendorProductionRel.sent.map((record: any) => (
                  <SentRecordRow
                    key={record.id}
                    productionId={data.vendorProductionRel?.id}
                    record={record}
                    processId={data.id}
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="py-20 text-center text-slate-400 italic"
                  >
                    No shipments recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value, theme }: any) => {
  const themes: Record<string, string> = {
    blue: "bg-blue-50/50 border-blue-100 text-blue-600",
    emerald: "bg-emerald-50/50 border-emerald-100 text-emerald-600",
    slate: "bg-slate-50/50 border-slate-100 text-slate-600",
    orange: "bg-orange-50/50 border-orange-100 text-orange-600",
    rose: "bg-rose-50/50 border-rose-100 text-rose-600",
  };
  return (
    <div
      className={`p-5 rounded-3xl border transition-all hover:scale-[1.02] ${themes[theme]} h-full flex flex-col justify-center relative overflow-hidden`}
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] opacity-70 mb-2">
        {label}
      </p>
      <p className="text-2xl font-bold tracking-tight text-slate-800">
        {value?.toLocaleString() || 0}
      </p>
      <div className="absolute -right-2 -bottom-2 opacity-[0.08] text-slate-400">
        <Hash size={60} />
      </div>
    </div>
  );
};

export default VendorSplitView;
