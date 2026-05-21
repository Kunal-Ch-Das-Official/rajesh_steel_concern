import { useMemo, useState } from "react";
import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Line,
} from "recharts";

// --- Types ---

interface Labour {
  id: string;
  labourName: string;
  phoneNumber: string;
  dailyWage: string;
  isFixedWage: boolean;
}

interface Production {
  id: string;
  typeOfWork: string;
  totalProducedItem: number;
  totalPlayingHours: string;
  producedQuantity: number;
  rejection: number;
  totalLabourCharges: string;
}

export interface WorkerRecord {
  id: string;
  labourId: string;
  workingHour: string;
  production: Production | null;
  labour: Labour;
}

interface AnalyticsData {
  name: string;
  items: number;
  hours: number;
  rejections: number;
  productivity: number;
  quality: number;
}

// ... (imports and interfaces remain same)

const WorkerAnalytics = ({ data }: { data: WorkerRecord[] }) => {
  const [filter, setFilter] = useState("");

  // 1. DATA FALLBACK: If no data, return early with an empty state UI
  if (!data || data.length === 0) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center bg-white m-8 rounded-4xl border border-dashed border-gray-200 p-12 text-center">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-800 uppercase tracking-widest">
          No Personnel Data
        </h2>
        <p className="text-gray-400 mt-2 max-w-xs mx-auto text-sm">
          Analytics cannot be generated because no worker records were found in
          the system.
        </p>
      </div>
    );
  }

  const analytics = useMemo(() => {
    const workerMap: Record<string, AnalyticsData> = {};

    data.forEach((item) => {
      // Safety check: ensure item and labour exist
      if (!item || !item.labour) return;

      const name = item.labour.labourName || "Unknown";
      const hours = parseFloat(item.workingHour || "0");
      const produced = item.production?.totalProducedItem || 0;
      const rejected = item.production?.rejection || 0;

      if (!workerMap[name]) {
        workerMap[name] = {
          name,
          items: 0,
          hours: 0,
          rejections: 0,
          productivity: 0,
          quality: 0,
        };
      }
      workerMap[name].items += produced;
      workerMap[name].hours += hours;
      workerMap[name].rejections += rejected;
    });

    return Object.values(workerMap)
      .map((w) => ({
        ...w,
        productivity: parseFloat((w.items / (w.hours || 1)).toFixed(2)),
        quality:
          w.items > 0
            ? parseFloat(
                (((w.items - w.rejections) / w.items) * 100).toFixed(1),
              )
            : 100,
      }))
      .sort((a, b) => b.productivity - a.productivity);
  }, [data]);

  // Handle filtering (if search leads to 0 results)
  const filtered = analytics.filter((w) =>
    w.name.toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* ... Header and Search ... */}

        {/* 2. SEARCH FALLBACK: If search query has no matches */}
        {filtered.length === 0 && filter !== "" ? (
          <div className="bg-white p-20 rounded-4xl text-center border border-gray-100">
            <p className="text-gray-400 italic">
              No workers matching "{filter}"
            </p>
          </div>
        ) : (
          <>
            {/* Header Section: Stacked on Mobile, Row on Desktop */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-gray-200 pb-8 gap-6">
              <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-light text-gray-900 uppercase tracking-[0.2em]">
                  Worker Performance
                </h1>
                <p className="text-gray-400 text-xs md:text-sm font-medium">
                  Analytics Engine • {analytics.length} Active Personnel
                </p>
              </div>
              <div className="w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Search by name..."
                  className="w-full md:w-72 px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm shadow-sm"
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>
            </div>

            {/* Stats Grid: 1 col on mobile, 3 on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8 mb-12">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Total Workforce
                </p>
                <p className="text-3xl font-bold text-gray-800">
                  {analytics.length}
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">
                  Avg Productivity
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold text-blue-600">
                    {(
                      analytics.reduce(
                        (acc, curr) => acc + curr.productivity,
                        0,
                      ) / (analytics.length || 1)
                    ).toFixed(2)}
                  </p>
                  <span className="text-xs text-blue-400 font-medium font-mono">
                    pcs/hr
                  </span>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-green-50 shadow-sm sm:col-span-2 md:col-span-1">
                <p className="text-[10px] font-bold text-green-500 uppercase tracking-widest mb-2">
                  Quality Standard
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {(
                    analytics.reduce((acc, curr) => acc + curr.quality, 0) /
                    (analytics.length || 1)
                  ).toFixed(1)}
                  %
                </p>
              </div>
            </div>

            {/* Chart Section */}
            <div className="bg-white p-4 md:p-8 rounded-4xl border border-gray-100 shadow-xl shadow-gray-200/50 mb-12">
              <h3 className="text-base md:text-lg font-bold text-gray-800 mb-8 flex items-center gap-3">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Efficiency Spectrum
              </h3>
              <div className="h-[300px] md:h-[450px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={filtered}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#F1F5F9"
                    />
                    <XAxis dataKey="name" hide />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94A3B8", fontSize: 10 }}
                    />
                    <Tooltip
                      cursor={{ fill: "#F8FAFC" }}
                      contentStyle={{
                        border: "none",
                        borderRadius: "12px",
                        boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Bar
                      dataKey="items"
                      name="Units"
                      fill="#3B82F6"
                      barSize={window.innerWidth < 768 ? 10 : 25}
                      radius={[6, 6, 0, 0]}
                    />
                    <Line
                      type="monotone"
                      dataKey="hours"
                      name="Hours"
                      stroke="#F59E0B"
                      strokeWidth={3}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Table Section: Responsive Scroll */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold tracking-widest">
                    <tr>
                      <th className="p-5">Personnel</th>
                      <th className="p-5">Total Hours</th>
                      <th className="p-5">Output</th>
                      <th className="p-5">Efficiency</th>
                      <th className="p-5 text-right">Quality</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm">
                    {filtered.map((w, i) => (
                      <tr
                        key={i}
                        className="hover:bg-blue-50/30 transition-colors group"
                      >
                        <td className="p-5 font-semibold text-gray-700">
                          {w.name}
                        </td>
                        <td className="p-5 text-gray-500 font-mono">
                          {w.hours}h
                        </td>
                        <td className="p-5 text-gray-500 font-mono">
                          {w.items}
                        </td>
                        <td className="p-5">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-gray-800 w-8">
                              {w.productivity}
                            </span>
                            <div className="hidden sm:block flex-1 max-w-[100px] h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="bg-blue-500 h-full transition-all duration-500"
                                style={{
                                  width: `${Math.min(w.productivity * 10, 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-5 text-right">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold ${
                              w.quality >= 95
                                ? "bg-green-50 text-green-600"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {w.quality}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WorkerAnalytics;
