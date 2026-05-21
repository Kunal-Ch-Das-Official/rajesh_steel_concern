/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Users, ShoppingCart, Factory, Globe, TrendingUp } from "lucide-react";

// --- Dummy Data ---
const purchaseData = [
  { month: "Jan", orders: 400 },
  { month: "Feb", orders: 600 },
  { month: "Mar", orders: 900 },
  { month: "Apr", orders: 1400 },
  { month: "May", orders: 2100 },
  { month: "Jun", orders: 3200 },
];

const productionData = [
  { name: "Completed", value: 65, color: "#10B981" },
  { name: "In Progress", value: 25, color: "#F59E0B" },
  { name: "Delayed", value: 10, color: "#EF4444" },
];

const labourData = [
  { day: "Mon", hours: 120 },
  { day: "Tue", hours: 150 },
  { day: "Wed", hours: 180 },
  { day: "Thu", hours: 170 },
  { day: "Fri", hours: 210 },
  { day: "Sat", hours: 140 },
];

const countryData = [
  { country: "India", visits: 4500 },
  { country: "USA", visits: 3200 },
  { country: "Germany", visits: 2100 },
  { country: "UK", visits: 1800 },
];

// --- Sub-Components ---
const StatCard = ({ title, value, icon: Icon, trend }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <h3 className="text-2xl font-bold mt-1">{value}</h3>
        {trend && (
          <p className="text-xs text-emerald-500 font-semibold mt-2 flex items-center">
            <TrendingUp size={12} className="mr-1" /> {trend}
          </p>
        )}
      </div>
      <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
        <Icon size={20} />
      </div>
    </div>
  </div>
);

const HomeDashboard = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Operational Analytics
        </h1>
        <p className="text-slate-500">
          Real-time overview of manufacturing and sales performance.
        </p>
      </header>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Purchase Orders"
          value="8,432"
          icon={ShoppingCart}
          trend="+24% Month over Month"
        />
        <StatCard
          title="Production Efficiency"
          value="94.2%"
          icon={Factory}
          trend="+2.1% from target"
        />
        <StatCard title="Active Labour Force" value="1,240" icon={Users} />
        <StatCard title="Global Reach" value="42 Countries" icon={Globe} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Purchase Order Growth (Advanced Area Chart) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold mb-6">
            Purchase Order Exponential Growth
          </h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={purchaseData}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b" }}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="orders"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorOrders)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Production Status (Pie Chart) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold mb-6">Production Status</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={productionData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {productionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {productionData.map((item) => (
              <div key={item.name} className="flex justify-between text-sm">
                <span className="text-slate-500 flex items-center">
                  <span
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  {item.name}
                </span>
                <span className="font-semibold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Labour Work Graph (Bar Chart) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold mb-6">Labour Hours (Weekly)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={labourData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="hours" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Visitors by Country */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold mb-6">Top Country Visits</h2>
          <div className="space-y-6">
            {countryData.map((item) => (
              <div key={item.country}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-slate-700">
                    {item.country}
                  </span>
                  <span className="text-slate-500">
                    {item.visits.toLocaleString()} visits
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-500 h-full rounded-full"
                    style={{ width: `${(item.visits / 5000) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeDashboard;
