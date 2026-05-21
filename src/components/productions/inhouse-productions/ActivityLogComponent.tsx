import { useMemo, useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 

  Calendar, 
  
  MoreHorizontal,

  X
} from 'lucide-react';

/* =========================================================
   TYPES (Consistent with your API)
========================================================= */
interface WorkingLabour {
  id: string;
  labourId: string;
  machineId: string;
  workingHour: string;
}

export interface ProductionLog {
  id: string;
  typeOfWork: string;
  dateOfWork: string;
  producedQuantity: number;
  rejection: number;
  costPerPiece: string;
  totalLabourCharges: string;
  workingLabours: WorkingLabour[];
}

/* =========================================================
   MAIN COMPONENT
========================================================= */
const ProductionLedgerPage = ({ logs }: { logs: ProductionLog[] }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Advanced Filter States
  const [minQty, setMinQty] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = log.typeOfWork.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesQty = minQty ? log.producedQuantity >= Number(minQty) : true;
      const logDate = new Date(log.dateOfWork);
      const matchesDate = (!dateRange.start || logDate >= new Date(dateRange.start)) &&
                          (!dateRange.end || logDate <= new Date(dateRange.end));
      
      return matchesSearch && matchesQty && matchesDate;
    });
  }, [logs, searchTerm, minQty, dateRange]);

  const stats = useMemo(() => {
    const total = filteredLogs.reduce((acc, curr) => acc + curr.producedQuantity, 0);
    const cost = filteredLogs.reduce((acc, curr) => acc + Number(curr.totalLabourCharges), 0);
    return { total, cost };
  }, [filteredLogs]);

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10 font-sans text-slate-900">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Header & Mini Stats */}
        <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">Production Ledger</h1>
            <p className="text-sm text-slate-500 font-medium">Monitoring {filteredLogs.length} active entries</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <MiniStat label="Net Production" value={stats.total} />
            <MiniStat label="Labor Cost" value={`₹${stats.cost.toLocaleString()}`} />
            <button className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-50 transition-all">
              <Download size={16} /> Export
            </button>
          </div>
        </header>

        {/* Filter Section */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
          <div className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search by work type..." 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 rounded-xl text-sm outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${isFilterOpen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              <Filter size={16} /> Advanced Filters
            </button>
          </div>

          {isFilterOpen && (
            <div className="p-6 bg-slate-50/50 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-in slide-in-from-top-2 duration-300">
              <FilterInput label="Min. Quantity" type="number" value={minQty} onChange={setMinQty} placeholder="Ex: 50" />
              <FilterInput label="Start Date" type="date" value={dateRange.start} onChange={(val:any) => setDateRange({...dateRange, start: val})} />
              <FilterInput label="End Date" type="date" value={dateRange.end} onChange={(val:any) => setDateRange({...dateRange, end: val})} />
              <div className="flex items-end">
                <button 
                  onClick={() => { setMinQty(""); setDateRange({start: "", end: ""}); setSearchTerm(""); }}
                  className="text-xs font-bold text-rose-500 hover:underline flex items-center gap-1 mb-3"
                >
                  <X size={14} /> Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Work Details</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">Output</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">Labor Info</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">Valuation</th>
                  <th className="px-6 py-4 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => (
                  <TableRow key={log.id} log={log} />
                ))}
              </tbody>
            </table>
            {filteredLogs.length === 0 && (
              <div className="py-20 text-center text-slate-400 italic text-sm">No records found matching your filters.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   SUB-COMPONENTS
========================================================= */

const TableRow = ({ log }: { log: ProductionLog }) => {
  const date = new Date(log.dateOfWork).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  
  return (
    <tr className="group hover:bg-blue-50/30 transition-colors">
      <td className="px-6 py-5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-xs uppercase group-hover:bg-blue-600 group-hover:text-white transition-all">
            {log.typeOfWork.charAt(0)}
          </div>
          <div>
            <div className="text-sm font-bold text-slate-800">{log.typeOfWork}</div>
            <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Calendar size={12} /> {date} • ID: {log.id.slice(-6).toUpperCase()}
            </div>
          </div>
        </div>
      </td>

      <td className="px-6 py-5">
        <div className="text-center">
          <div className="text-sm font-black text-slate-700">{log.producedQuantity}</div>
          <div className={`text-[10px] font-bold uppercase tracking-tight ${log.rejection > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
            {log.rejection > 0 ? `${log.rejection} Rejections` : 'Clean Batch'}
          </div>
        </div>
      </td>

      <td className="px-6 py-5">
        <div className="flex flex-col items-center">
          <div className="flex -space-x-2 mb-1">
            {log.workingLabours.slice(0, 3).map((_, i) => (
              <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[8px] font-bold">L</div>
            ))}
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase">
            {log.workingLabours.length} Workers Assigned
          </span>
        </div>
      </td>

      <td className="px-6 py-5">
        <div className="text-center">
          <div className="text-sm font-bold text-blue-600">₹{Number(log.totalLabourCharges).toLocaleString()}</div>
          <div className="text-[10px] font-medium text-slate-400">₹{log.costPerPiece}/pc</div>
        </div>
      </td>

      <td className="px-6 py-5 text-right">
        <button className="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all">
          <MoreHorizontal size={20} />
        </button>
      </td>
    </tr>
  );
};

const MiniStat = ({ label, value }: any) => (
  <div className="bg-white border border-slate-200 px-5 py-2.5 rounded-xl shadow-sm">
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{label}</p>
    <p className="text-base font-black text-slate-800 leading-none">{value}</p>
  </div>
);

const FilterInput = ({ label, type, value, onChange, placeholder }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
    <input 
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-blue-500 outline-none transition-all shadow-sm"
    />
  </div>
);

export default ProductionLedgerPage;