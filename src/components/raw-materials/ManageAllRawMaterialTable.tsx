import React from "react";
import { ShoppingCart, Trash2, Edit, Package, FileText } from "lucide-react";
import { Link } from "react-router";

interface TypeManageAllRawMaterialTableProps {
  id: string;
  itemName: string;
  ratePerKg: number;
  weightPerPcs: number;
  createdAt: string;
  updatedAt: string | null;
  isRemoved: boolean;
}

const ManageAllRawMaterialTable: React.FC<{
  data: TypeManageAllRawMaterialTableProps[];
}> = ({ data }) => {
  // Shared Action Buttons Component
  const ActionGroup = ({
    item,
  }: {
    item: TypeManageAllRawMaterialTableProps;
  }) => (
    <div className="flex items-center gap-1.5 md:gap-3">
      <Link
        to={`/purchase-raw-material/${item.id}`}
        title="Purchase"
        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
      >
        <ShoppingCart size={18} />
      </Link>
      <button
        title="Edit"
        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
      >
        <Edit size={18} />
      </button>
      <Link
        to={`/preview-raw-material/${item.id}`}
        title="Preview"
        className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
      >
        <FileText size={18} />
      </Link>
      <button
        title="Remove"
        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );

  return (
    <div className="w-full bg-slate-50 min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 px-6 py-6 rounded-2xl shadow-lg border border-slate-800">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Raw Materials Inventory
            </h2>
            <p className="text-slate-400 text-xs md:text-sm mt-1">
              Live stock monitoring and cost management
            </p>
          </div>
          <div className="inline-flex items-center px-4 py-2 bg-white/5 rounded-xl border border-white/10 w-fit">
            <span className="text-slate-300 text-sm font-medium">
              Items: <span className="text-white ml-1">{data.length}</span>
            </span>
          </div>
        </div>

        {/* --- MOBILE CARD VIEW (Visible on < 768px) --- */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {data.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm active:ring-2 active:ring-blue-100 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 bg-slate-100 rounded-lg">
                  <Package className="w-5 h-5 text-slate-600" />
                </div>
                <h3 className="font-bold text-slate-800 truncate">
                  {item.itemName}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5 border-y border-slate-50 py-4">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Rate / Kg
                  </p>
                  <p className="text-sm font-semibold text-slate-700">
                    ₹{item.ratePerKg}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Weight / Pc
                  </p>
                  <p className="text-sm font-semibold text-slate-700">
                    {item.weightPerPcs} kg
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Total Rate
                  </p>
                  <p className="text-lg font-bold text-blue-600">
                    ₹{(item.ratePerKg * item.weightPerPcs).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex justify-center border-t border-slate-50 pt-3">
                <ActionGroup item={item} />
              </div>
            </div>
          ))}
        </div>

        {/* --- DESKTOP TABLE VIEW (Visible on >= 768px) --- */}
        <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Item Name
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
                  Rate / Kg
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
                  Weight / Pcs
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
                  Total Rate
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-blue-50/20 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-lg border border-slate-100 group-hover:bg-white group-hover:border-blue-100 transition-all">
                        <Package className="w-4 h-4 text-slate-500 group-hover:text-blue-600" />
                      </div>
                      <span className="font-semibold text-slate-700">
                        {item.itemName}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center tabular-nums text-slate-600 font-medium">
                    ₹{item.ratePerKg}
                  </td>
                  <td className="px-6 py-4 text-center text-slate-600 font-medium">
                    {item.weightPerPcs}{" "}
                    <span className="text-[10px] text-slate-400 font-bold uppercase ml-1">
                      kg
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-bold tabular-nums border border-blue-100">
                      ₹{(item.ratePerKg * item.weightPerPcs).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end">
                      <ActionGroup item={item} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageAllRawMaterialTable;
