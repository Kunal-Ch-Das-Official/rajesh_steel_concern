import React, { useMemo, useState } from "react";
import {
  TrendingUp,
  AlertCircle,
  Download,
  Filter,
  Calendar,
  Wallet,
  ArrowUpRight,
  BarChart3,
  Phone,
  Activity,
  Layers,
  Cpu,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Link } from "react-router";

// --- Types (Kept same) ---
export interface TypeCloudinaryResponse { publicId: string; accessUrl: string; }
export interface Production { id: string; typeOfWork: string; totalProducedItem: number; producedQuantity: number; rejection: number; totalLabourCharges: string; dateOfWork: string; }
export interface ProductionEntry { id: string; labourId: string; productionId: string; machineId: string; taskType: string | null; workingHour: string; dateOfWork: string; isAbsent: boolean; production: Production | null; }
export interface TypeLabourPayment { id: string; labourId: string; totalHours: string; startDate: string; endDate: string; totalPayment: string; paymentVoucher: TypeCloudinaryResponse; createdAt: string; updatedAt: string; isRemoved: boolean; }
export interface LabourData { id: string; labourName: string; phoneNumber: string; dailyWage: string; isFixedWage: boolean; productions: ProductionEntry[]; payment: TypeLabourPayment[]; }

const LabourDashboard: React.FC<{ data: LabourData }> = ({ data }) => {
  const [filterType, setFilterType] = useState<string>("all");

  const stats = useMemo(() => {
    const hourlyWage = Number(data.dailyWage) / 8;
    const filtered = filterType === "all" ? data.productions : data.productions.filter((p) => (p.production ? p.production.typeOfWork : p.taskType) === filterType);

    let totalProduced = 0, totalRejection = 0, totalPayableHours = 0, totalEarnings = 0;
    const workMap: Record<string, number> = {};
    const chartDataMap: Record<string, { name: string; produced: number; earnings: number; timestamp: number }> = {};

    filtered.forEach((item) => {
      const rawHours = Number(item.workingHour || 0);
      const payableHours = rawHours > 8.5 ? rawHours - 1 : rawHours;
      totalPayableHours += payableHours;
      const dayPay = payableHours * hourlyWage + (rawHours > 8 ? 75 : 0);
      totalEarnings += dayPay;

      const qty = item.production ? Number(item.production.totalProducedItem || 0) : 0;
      const rej = item.production ? Number(item.production.rejection || 0) : 0;
      const type = item.production ? item.production.typeOfWork : item.taskType || "General Task";

      totalProduced += qty;
      totalRejection += rej;
      workMap[type] = (workMap[type] || 0) + qty;

      const dateKey = new Date(item.dateOfWork).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (!chartDataMap[dateKey]) {
        chartDataMap[dateKey] = { name: dateKey, produced: 0, earnings: 0, timestamp: new Date(item.dateOfWork).getTime() };
      }
      chartDataMap[dateKey].produced += qty;
      chartDataMap[dateKey].earnings += dayPay;
    });

    const totalPaid = data.payment.reduce((acc, curr) => acc + Number(curr.totalPayment || 0), 0);
    const chartData = Object.values(chartDataMap).sort((a, b) => a.timestamp - b.timestamp);
    const distribution = Object.entries(workMap).map(([name, value]) => ({
      name,
      percentage: ((value / (totalProduced || 1)) * 100).toFixed(0),
    })).sort((a, b) => Number(b.percentage) - Number(a.percentage));

    return {
      totalProduced, totalRejection, totalHours: totalPayableHours, totalEarnings, totalPaid,
      balance: totalEarnings - totalPaid, chartData, distribution, uniqueWorkTypes: Object.keys(workMap),
      efficiency: totalPayableHours > 0 ? (totalProduced / totalPayableHours).toFixed(1) : "0",
    };
  }, [data, filterType]);

  return (
    <div className="min-h-screen bg-[#FDFDFD] p-4 sm:p-6 lg:p-10 font-sans text-slate-800 antialiased">
      {/* Header - Stacks on Mobile */}
      <header className="mb-8 lg:mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase">
            <Activity size={12} /> Labour Insights v2.0
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight leading-tight">
            {data.labourName}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-slate-500 text-xs sm:text-sm font-medium">
            <span className="flex items-center gap-1.5"><Phone size={14} className="opacity-70" /> {data.phoneNumber}</span>
            <span className="hidden sm:block h-4 w-px bg-slate-200" />
            <span className={`px-2.5 py-0.5 rounded-lg border bg-white ${data.isFixedWage ? "border-blue-100 text-blue-600" : "border-amber-100 text-amber-600"}`}>
              {data.isFixedWage ? "Fixed Plan" : "Variable Plan"} • ₹{data.dailyWage}/day
            </span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Link to={`/payment-voucher/${data.id}`} className="group flex items-center justify-center gap-2 bg-white border border-slate-200 px-5 py-3 rounded-xl text-sm font-medium hover:border-indigo-200 transition-all shadow-sm">
            <Calendar size={18} className="text-slate-400 group-hover:text-indigo-500 transition-colors" /> Weekly Statement
          </Link>
          <button className="flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
            <Download size={18} /> Export Analytics
          </button>
        </div>
      </header>

      {/* KPI Grid - 1 col on mobile, 2 on tablet, 4 on desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 lg:mb-10">
        <StatCard title="Production" value={stats.totalProduced.toLocaleString()} label={`${stats.totalRejection} rejections`} icon={<Layers size={20} />} color="indigo" />
        <StatCard title="Gross Earnings" value={`₹${stats.totalEarnings.toLocaleString()}`} label={`₹${stats.totalPaid.toLocaleString()} paid`} icon={<Wallet size={20} />} color="emerald" />
        <StatCard title="Productivity" value={`${stats.efficiency} /hr`} label={`${stats.totalHours.toFixed(1)} hrs active`} icon={<TrendingUp size={20} />} color="blue" />
        <StatCard title="Due Balance" value={`₹${Math.max(0, stats.balance).toLocaleString()}`} label="Pending Disbursal" icon={<AlertCircle size={20} />} color="rose" />
      </div>

      {/* Analytics Section - Charts stack on mobile/tablet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mb-8 lg:mb-10">
        <div className="lg:col-span-2 bg-white p-5 sm:p-8 rounded-3xl sm:rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">Performance Matrix</h3>
              <p className="text-sm text-slate-400 font-medium">Daily output vs. financial growth</p>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-100 self-start sm:self-auto">
              <Filter size={14} className="ml-2 text-slate-400" />
              <select className="bg-transparent border-none text-xs font-semibold px-3 py-1.5 outline-none text-slate-600" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="all">Global View</option>
                {stats.uniqueWorkTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="h-[250px] sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.08} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="produced" stroke="#6366f1" strokeWidth={2.5} fill="url(#colorProd)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 sm:p-8 rounded-3xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-6 sm:mb-8">
            <div className="p-2 bg-slate-50 rounded-lg text-slate-400"><BarChart3 size={20} /></div>
            <h3 className="text-xl font-semibold text-slate-900">Task Split</h3>
          </div>
          <div className="space-y-5 flex-1">
            {stats.distribution.map((item) => (
              <div key={item.name} className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-medium text-slate-500 leading-none truncate max-w-[150px]">{item.name}</span>
                  <span className="text-sm font-semibold text-slate-900 leading-none">{item.percentage}%</span>
                </div>
                <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${item.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/50 flex items-start gap-3">
            <Cpu size={18} className="text-indigo-500 mt-0.5 shrink-0" />
            <p className="text-[12px] text-indigo-700 font-medium leading-relaxed">
              Main focus: <span className="font-bold">{stats.distribution[0]?.name || "N/A"}</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Table Section - Horizontal Scroll Enabled for Small Screens */}
      <div className="bg-white rounded-3xl sm:rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 sm:px-8 py-5 sm:py-6 border-b border-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <h3 className="text-lg font-semibold text-slate-900">Recent Logs</h3>
          </div>
          <button className="text-indigo-600 text-sm font-semibold">History</button>
        </div>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-left min-w-[700px]">
            <thead>
              <tr className="text-slate-400 text-[10px] uppercase tracking-wider font-bold">
                <th className="px-6 sm:px-10 py-4">Timestamp</th>
                <th className="px-6 sm:px-10 py-4">Operation</th>
                <th className="px-6 sm:px-10 py-4 text-center">Net Output</th>
                <th className="px-6 sm:px-10 py-4 text-center">Duration</th>
                <th className="px-6 sm:px-10 py-4 text-right">Computed Wage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.productions.slice(0, 8).map((item) => {
                const rawHours = Number(item.workingHour);
                const payableHours = rawHours > 8.5 ? rawHours - 1 : rawHours;
                const dayWage = payableHours * (Number(data.dailyWage) / 8) + (rawHours > 8 ? 75 : 0);
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-all">
                    <td className="px-6 sm:px-10 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-800">{new Date(item.dateOfWork).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</span>
                        <span className="text-[10px] text-slate-400">ID: {item.machineId?.split("-")[0] || "N/A"}</span>
                      </div>
                    </td>
                    <td className="px-6 sm:px-10 py-4">
                      <span className="text-[12px] font-medium text-slate-600 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                        {item.production ? item.production.typeOfWork : item.taskType}
                      </span>
                    </td>
                    <td className="px-6 sm:px-10 py-4 text-center">
                      <span className="text-sm font-semibold">{item.production?.totalProducedItem || "—"}</span>
                    </td>
                    <td className="px-6 sm:px-10 py-4 text-center">
                      <span className="text-xs font-semibold text-slate-500">{payableHours}h</span>
                    </td>
                    <td className="px-6 sm:px-10 py-4 text-right">
                      <span className="text-sm font-semibold text-indigo-600">₹{dayWage.toLocaleString()}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- Refined Stat Card (Responsive Text) ---
const StatCard = ({ title, value, label, icon, color }: any) => {
  const themes: any = {
    indigo: "text-indigo-600 bg-indigo-50/50 border-indigo-100",
    emerald: "text-emerald-600 bg-emerald-50/50 border-emerald-100",
    blue: "text-blue-600 bg-blue-50/50 border-blue-100",
    rose: "text-rose-600 bg-rose-50/50 border-rose-100",
  };
  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${themes[color]}`}>{icon}</div>
      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{title}</p>
      <h4 className="text-xl sm:text-2xl font-semibold text-slate-900 truncate">{value}</h4>
      <p className="text-[10px] font-medium text-slate-400 mt-2 flex items-center gap-1"><ArrowUpRight size={10} /> {label}</p>
    </div>
  );
};

// --- Custom Tooltip (Compact for Mobile) ---
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-xl shadow-xl border border-white/10">
        <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 border-b border-white/10 pb-1.5 mb-2">{payload[0].payload.name}</p>
        <div className="text-[11px] space-y-1">
          <div className="flex justify-between gap-4"><span>Produced</span><span className="font-bold">{payload[0].value}</span></div>
          <div className="flex justify-between gap-4"><span>Earnings</span><span className="font-bold text-emerald-400">₹{payload[0].payload.earnings.toFixed(0)}</span></div>
        </div>
      </div>
    );
  }
  return null;
};

export default LabourDashboard;