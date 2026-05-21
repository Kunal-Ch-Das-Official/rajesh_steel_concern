import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { 
  Truck, Clock, Plus, Receipt, 
  History, ShieldCheck, Box,
  ArrowUpRight, ArrowDownLeft, Calendar, Globe, Navigation,
  AlertCircle,
  MapPin
} from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import InternalErrorRes from '../../../utils/toast/InternalErrorRes';
import apiUrl from '../../../apis/apiUrl';
import envConfig from '../../../config/envConfig';

// --- Interfaces remain consistent ---
export interface SentItem {
  id: string;
  sentDate: string;
  sentQty: number;
  remarks: string;
  truckNumber: string;
  transportProvider: string;
}

export interface ReceiptItem {
  id: string;
  receivedQty: number;
  rejectedQty: number;
  receivedDate: string;
  status: string;
  remarks: string;
  truckNumber: string,
  transportProvider: string,
  createdAt:Date | string,
}

export interface VendorProductionResponse {
  id: string;
  calculateExpectedDate: string;
  status: string;
  expectedDays: number;
  plannedQuantity: number;
  vendorRef: {
    id: string;
    fullName: string;
    role: string;
    directorResponse: "APPROVED" | "PENDING" | "REJECTED";
    respondBy: string;
    respondAt: string;
  };
  sent: SentItem[];
  receipts: ReceiptItem[];
  productionProcessRel: {
    id: string;
    plannedQuantity: number
  }
}

const PreviewVendorDashboard: React.FC = () => {
  const { vendorProductionId } = useParams<{ vendorProductionId: string }>();
  const [data, setData] = useState<VendorProductionResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiUrl.get(`${envConfig.FETCH_VENDOR_PRODUCTION_RECORD_URL}/${vendorProductionId}`);
      setData(response.data);
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  }, [vendorProductionId]);

  useEffect(() => {
    if (vendorProductionId) fetchData();
  }, [fetchData, vendorProductionId]);



  const totalSent = useMemo(() => data?.sent.reduce((acc, curr) => acc + curr.sentQty, 0) || 0, [data]);
  const totalReceived = useMemo(() => data?.receipts.reduce((acc, curr) => acc + (curr.receivedQty || 0), 0) || 0, [data]);
  const totalRejected = useMemo(() => data?.receipts.reduce((acc, curr) => acc + (curr.rejectedQty || 0), 0) || 0, [data]);
  
  const isSupplyComplete = totalSent >= (data?.productionProcessRel?.plannedQuantity || 0);
  const latestSent = data?.sent[0];

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfcfd]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
          <Box className="absolute inset-0 m-auto w-4 h-4 text-indigo-600 animate-pulse" />
        </div>
        <span className="text-[10px] font-bold tracking-[0.4em] text-slate-400 uppercase">Loading Assets</span>
      </div>
    </div>
  );

  if (!data) return <div className="p-20 text-center text-slate-500 font-medium">Record not found.</div>;

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 font-sans antialiased">
      {/* Structural Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] bg-size-[32px_32px] mask-[radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto p-6 lg:p-12">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="px-2.5 py-1 rounded bg-slate-900 text-white text-[10px] font-bold tracking-widest uppercase">
                Node {data.id.slice(0, 8)}
              </div>
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded ring-1 ring-inset text-[10px] font-bold uppercase tracking-wider ${
                data.vendorRef.directorResponse === 'APPROVED' 
                ? 'ring-emerald-500/20 bg-emerald-50 text-emerald-700' 
                : 'ring-rose-500/20 bg-rose-50 text-rose-700'
              }`}>
                <span className={`w-1 h-1 rounded-full animate-pulse ${data.vendorRef.directorResponse === 'APPROVED' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                {data.vendorRef.directorResponse}
              </div>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
              Supply <span className="text-slate-400 font-light">Orchestrator</span>
            </h1>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Link 
              to={`/goods-receive-record/vendor/${vendorProductionId}/${latestSent?.id}/${data.productionProcessRel.id}/${latestSent?.sentQty}`}
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-[0.98]"
            >
              <Receipt size={16} />
              Receive Log
            </Link>
            
            {!isSupplyComplete && (
              <button className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 rounded-xl text-sm font-semibold text-white hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 active:scale-[0.98]">
                <Plus size={16} />
                New Dispatch
              </button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-8 space-y-8">
            
            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Target', val: data?.productionProcessRel?.plannedQuantity, icon: Box, color: 'text-slate-400' },
                { label: 'Dispatched', val: totalSent, icon: ArrowUpRight, color: 'text-indigo-600' },
                { label: 'In-Hand', val: totalReceived, icon: ArrowDownLeft, color: 'text-emerald-600' },
                { label: 'Anomaly', val: totalRejected, icon: AlertCircle, color: 'text-rose-500' },
              ].map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm">
                  <div className={`${item.color} mb-4`}>
                    <item.icon size={18} />
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-1">{item.label}</p>
                  <h3 className="text-xl font-bold text-slate-900">{item.val?.toLocaleString()}</h3>
                </div>
              ))}
            </div>

            {/* Logistics Glass Board */}
            <div className="bg-white rounded-3xl border border-slate-200/60 overflow-hidden shadow-sm">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                  <Navigation size={14} className="text-indigo-600" /> Active Movement
                </h3>
                <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-ping" />
                  REAL-TIME
                </div>
              </div>

              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                      <Globe size={20} className="text-slate-400" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Logistics Partner</p>
                      <p className="font-semibold text-slate-900">{latestSent?.transportProvider || 'Standard Delivery'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                      <Truck size={20} className="text-slate-400" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Fleet Reference</p>
                      <p className="font-semibold text-slate-900">{latestSent?.truckNumber || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-2xl p-6 text-white flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Clock size={12} className="text-indigo-400" />
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Expected fulfillment</p>
                    </div>
                    <h4 className="text-2xl font-bold tracking-tight">
                      {new Date(data.calculateExpectedDate).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </h4>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-4 border-t border-slate-800 pt-4 font-medium italic">
                    SLA Window: {data.expectedDays} Business Days
                  </p>
                </div>
              </div>
            </div>

            {/* Receipt Table */}
<div className="bg-white rounded-3xl border border-slate-200/60 overflow-hidden shadow-sm transition-all hover:shadow-md">
  {/* Table Header */}
  <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white">
    <div className="flex items-center gap-2">
      <History size={16} className="text-indigo-500" />
      <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">
        Detailed Transaction Ledger
      </h3>
    </div>
    <div className="text-[10px] font-medium text-slate-400">
      Showing {data.receipts.length} entries
    </div>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full text-left border-collapse">
      <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        <tr>
          <th className="px-8 py-4 font-bold">Arrival & Batch</th>
          <th className="px-8 py-4 font-bold">Logistics Provider</th>
          <th className="px-8 py-4 text-center font-bold">Inflow</th>
          <th className="px-8 py-4 text-center font-bold">Quality</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {data.receipts.length > 0 ? (
          data.receipts.map((r) => (
            <tr key={r.id} className="group hover:bg-indigo-50/30 transition-all duration-200">
              {/* Arrival Date & Remarks */}
              <td className="px-8 py-5">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-900 leading-tight">
                    {new Date(r.receivedDate).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin size={10} className="text-slate-300" />
                    {r.remarks || 'Standard Warehouse Entry'}
                  </span>
                </div>
              </td>

              {/* Logistics Data from API */}
              <td className="px-8 py-5">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">
                    {r.transportProvider}
                  </span>
                  <span className="text-[10px] font-mono text-indigo-500 mt-0.5">
                    {r.truckNumber}
                  </span>
                </div>
              </td>

              {/* Quantity Received */}
              <td className="px-8 py-5 text-center">
                <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                  <span className="text-xs font-black text-emerald-600">
                    +{r.receivedQty.toLocaleString()}
                  </span>
                </div>
              </td>

              {/* Quality Status Logic */}
              <td className="px-8 py-5 text-center">
                <div className="flex flex-col items-center">
                  {r.rejectedQty > 0 ? (
                    <>
                      <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded uppercase">
                        Issues Detected
                      </span>
                      <span className="text-[9px] text-rose-400 font-medium mt-1">
                        -{r.rejectedQty} units
                      </span>
                    </>
                  ) : (
                    <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-tighter">
                      100% Quality Pass
                    </span>
                  )}
                </div>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={5} className="p-20 text-center">
              <div className="flex flex-col items-center opacity-40">
                <Box size={40} className="text-slate-300 mb-4" />
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400 italic">
                  Waiting for initial synchronization...
                </p>
              </div>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
  
  {/* Subtle Footer for Table */}
  <div className="bg-slate-50/50 px-8 py-4 border-t border-slate-100">
    <p className="text-[9px] text-slate-400 font-medium italic">
      Records are timestamped in UTC. Last updated: {new Date().toLocaleTimeString()}
    </p>
  </div>
</div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            
            {/* Vendor Profile Card */}
            <div className="bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm">
                <div className="flex flex-col items-center text-center">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-indigo-100">
                      {data.vendorRef.fullName.charAt(0)}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-lg border border-slate-100 flex items-center justify-center shadow-md">
                      <ShieldCheck size={16} className="text-emerald-500" />
                    </div>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900 leading-tight">{data.vendorRef.fullName}</h2>
                  <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest mt-1 mb-6">{data.vendorRef.role}</p>
                  
                  <div className="w-full grid grid-cols-2 gap-3">
                     <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Status</p>
                        <p className="text-xs font-bold text-slate-700">{data.status}</p>
                     </div>
                     <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Performance</p>
                        <p className="text-xs font-bold text-slate-700">A+ Grade</p>
                     </div>
                  </div>
                </div>
            </div>

            {/* Audit Protocol */}
            <div className="bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm">
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                  <Calendar size={14} /> Audit Trail
                </h3>

                <div className="space-y-6">
                  <div className="flex items-start gap-3">
                     <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500" />
                     <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Authorization Date</p>
                        <p className="text-sm font-semibold text-slate-800">{new Date(data.vendorRef.respondAt).toLocaleDateString()}</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-3">
                     <div className="mt-1 w-2 h-2 rounded-full bg-slate-200" />
                     <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Signatory Agent</p>
                        <p className="text-sm font-semibold text-slate-800">{data.vendorRef.respondBy || 'Digital Certificate'}</p>
                     </div>
                  </div>
                </div>

                <button className="w-full mt-8 py-3 bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-colors">
                  Download Protocol (PDF)
                </button>
            </div>

          </aside>
        </div>
      </div>
    </div>
  );
};

export default PreviewVendorDashboard;