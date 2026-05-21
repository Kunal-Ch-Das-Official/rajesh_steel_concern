import React, { useMemo } from "react";

export interface ProductionRecord {
  id: string;
  purchaseOrderId: string;
  catalogueId: string;
  plannedQuantity: number;
  isFinished: boolean;
  startDate: string; // ISO Date String
  endDate: string; // ISO Date String
  requiredTimeline: number;
  calculatedTimelineDate: string;
  totalStages: number;
  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;
}

export interface PurchaseOrderDocs {
  publicId: string;
  accessUrl: string;
}

export interface DashboardResponse {
  data: TypePurchaseOrderApiResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import type { TypePurchaseOrderApiResponse } from "../../types/api-response/TypeApiResponse";
import { FaDrumSteelpan } from "react-icons/fa";

const PoAnalyticsComponent: React.FC<DashboardResponse> = ({ data }) => {
  // 1. Fallback for Null, Undefined, or Empty Data
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8 bg-slate-50 rounded-4xl border-2 border-dashed border-slate-200">
        <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <FaDrumSteelpan className="text-slate-400 text-2xl" />
        </div>
        <h2 className="text-xl font-semibold text-slate-800">
          No Analytics Data
        </h2>
        <p className="text-slate-500 text-center max-w-sm mt-2">
          We couldn't find any active purchase orders to analyze. Try adding a
          new PO to see performance trends.
        </p>
      </div>
    );
  }

  // 2. Transform data for the line graph (only runs if data exists)
  const chartData = useMemo(() => {
    return [...data] // Create a copy to avoid mutating props with .sort()
      .sort(
        (a, b) => new Date(a.PODate).getTime() - new Date(b.PODate).getTime(),
      )
      .map((po) => ({
        date: new Date(po.PODate).toLocaleDateString("en-IN", {
          month: "short",
          day: "numeric",
        }),
        value: po.orderValue,
        name: po.PONumber,
      }));
  }, [data]);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Enterprise Performance Overview
        </h1>
        <p className="text-slate-500">
          Analyzing trends across {data.length} active purchase orders
        </p>
      </div>

      {/* Main Line Graph Card */}
      <div className="bg-white p-8 rounded-4xl border border-slate-200 shadow-sm mb-8">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Revenue & Volume Trend
            </h3>
            <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">
              Financial Year 2026
            </p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-xs font-bold text-slate-600">
                Order Value
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              <span className="text-xs font-bold text-slate-600">Quantity</span>
            </div>
          </div>
        </div>

        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 12, fontWeight: 500 }}
                dy={10}
              />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorValue)"
                animationDuration={1500}
              />
              <Line
                type="monotone"
                dataKey="quantity"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Table for Multiple POs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                PO Number
              </th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Client / Party
              </th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Order Value
              </th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((po) => (
              <tr
                key={po.id}
                className="hover:bg-blue-50/30 transition-colors group"
              >
                <td className="px-6 py-4 font-mono text-sm text-blue-600 font-bold">
                  {po.PONumber}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-slate-700">
                  {po.orderingParty}
                </td>
                <td className="px-6 py-4 text-sm font-bold">
                  ₹{po.orderValue.toLocaleString()}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                      po.currentStatus === "COMPLETED"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {po.currentStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 backdrop-blur-md p-4 border border-slate-200 shadow-xl rounded-xl">
        <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">
          {label}
        </p>
        <div className="space-y-1">
          <p className="text-sm font-bold text-blue-600">
            Value: ₹{payload[0].value.toLocaleString()}
          </p>
          <p className="text-sm font-medium text-emerald-600">
            Qty: {payload[1]?.value || payload[0].payload.quantity} Units
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export default PoAnalyticsComponent;
