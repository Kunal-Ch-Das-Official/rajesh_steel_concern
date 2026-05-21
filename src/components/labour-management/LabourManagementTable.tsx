import React, { type Dispatch, type SetStateAction } from "react";
import {
  Phone,
  Calendar,
  UserPlus,
  Users,
  SearchX,
  IdCardLanyard,
} from "lucide-react";
import { RiFileEditLine } from "react-icons/ri";
import { BsTrash } from "react-icons/bs";
import type { TypeLabour } from "../../types/api-response/TypeApiResponse";
import AlphaSection from "../../utils/ui/alpha-section/AlphaSectionProps";
import { Link } from "react-router";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { LuLayoutDashboard } from "react-icons/lu";

interface Props {
  data: TypeLabour[] | undefined;
  onDelete: Dispatch<SetStateAction<string | null>>;
  onAddClick: Dispatch<SetStateAction<boolean>>; // Added for the empty state CTA
}

const LabourManagementTable: React.FC<Props> = ({
  data,

  onDelete,
  onAddClick,
}) => {
  const isEmpty = data && data.length === 0;

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 font-sans antialiased">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-50 rounded-lg">
              <Users className="text-[#046299]" size={20} />
            </div>
            <h1 className="text-2xl font-bold text-slate-600">
              Labour Management
            </h1>
          </div>
          <p className="text-slate-500 text-sm font-medium">
            Seamlessly track your workforce and wage structures.
          </p>
        </div>

        <button
          onClick={() => onAddClick((prev) => !prev)}
          className="bg-linear-to-br from-[#2e9904] to-[#82b864] px-6 py-2.5 rounded-2xl shadow-[0_10px_20px_-10px_rgba(46,153,4,0.5)] flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-95 group"
        >
          <UserPlus
            size={18}
            className="text-white/80 group-hover:text-white"
          />
          <span className="text-sm font-bold text-white uppercase tracking-wide">
            Add Personnel
          </span>
        </button>
      </div>

      {/* Main Container */}
      <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] border border-slate-200/50 shadow-[0_20px_50px_rgba(0,0,0,0.04)] overflow-hidden transition-all duration-500">
        {isEmpty ? (
          /* --- BEAUTIFUL EMPTY STATE --- */
          <div className="py-24 px-6 flex flex-col items-center text-center animate-in fade-in zoom-in duration-700">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-green-100 rounded-full blur-3xl opacity-40 scale-150" />
              <div className="relative h-24 w-24 bg-white rounded-3xl border border-slate-100 shadow-xl flex items-center justify-center">
                <SearchX
                  size={48}
                  className="text-slate-200"
                  strokeWidth={1.5}
                />
              </div>
            </div>
            <h3 className="text-xl font-bold text-slate-600 mb-2">
              No Personnel Records
            </h3>
            <p className="text-slate-500 max-w-xs mx-auto leading-relaxed mb-8">
              Your workforce directory is currently empty. Start by adding your
              first team member to track their earnings.
            </p>

            <div className="w-full max-w-[250px]">
              <ThemeBtn
                btnType="button"
                handleBtnClick={() => onAddClick((prev) => !prev)}
                btnText=" Upload Labour Entry"
                iconsLogo={<IdCardLanyard className="text-lg" />}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/30">
                    <th className="px-8 py-5 text-sm text-slate-500 font-semibold">
                      Personnel
                    </th>
                    <th className="px-8 py-5 text-sm text-slate-500 font-semibold">
                      Contact
                    </th>
                    <th className="px-8 py-5 text-sm text-slate-500 font-semibold">
                      Wage Structure
                    </th>
                    <th className="px-8 py-5 text-sm text-slate-500 font-semibold">
                      Status
                    </th>
                    <th className="px-8 py-5 text-sm text-slate-500 font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data &&
                    data.map((labour) => (
                      <tr
                        key={labour.id}
                        className="group hover:bg-green-50/30 transition-all duration-300"
                      >
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <AlphaSection char={labour.labourName.charAt(0)} />
                            <span className="font-semibold text-slate-600 text-normal">
                              {labour.labourName}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                            <Phone
                              size={14}
                              strokeWidth={2.5}
                              className="text-slate-300"
                            />
                            {labour.phoneNumber}
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex flex-col">
                            <span className="text-slate-700 font-bold text-base">
                              ₹{labour.dailyWage}
                            </span>
                            <span
                              className={`text-[11px] font-normal px-1.5 py-0.5 rounded-md self-start mt-1
                              ${
                                labour.isFixedWage
                                  ? "bg-indigo-50 text-green-600"
                                  : "bg-amber-50 text-amber-600"
                              }`}
                            >
                              {labour.isFixedWage
                                ? "Fixed Salary"
                                : "Variable Daily"}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold border
                          ${
                            labour.isRemoved
                              ? "bg-red-50 text-red-600 border-red-100"
                              : "bg-emerald-50 text-emerald-600 border-emerald-100"
                          }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                labour.isRemoved
                                  ? "bg-red-500 animate-pulse"
                                  : "bg-emerald-500"
                              }`}
                            />
                            {labour.isRemoved ? "Inactive" : "Active"}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex justify-end gap-3">
                            <Link
                              title="Update Labour?"
                              to={`/update-labour/${labour.id}`}
                              className="p-2.5 rounded-xl text-slate-500 hover:text-green-600
                             bg-[#d7ffc4] hover:bg-green-100 transition-all cursor-pointer border border-transparent hover:border-green-100"
                            >
                              <RiFileEditLine size={20} />
                            </Link>
                            <button
                              title="Remove Labour?"
                              onClick={() => onDelete(labour.id)}
                              className="p-2.5 rounded-xl text-slate-500 bg-[#ffc7d8af] hover:text-rose-600 hover:bg-rose-200 transition-all cursor-pointer border border-transparent hover:border-rose-100"
                            >
                              <BsTrash size={20} />
                            </button>
                            <Link
                              title="Preview Labour?"
                              to={`/preview-labour/${labour.id}`}
                              className="p-2.5 rounded-xl text-slate-500 hover:text-blue-600
                             bg-[#c4f1ff] hover:bg-blue-100 transition-all cursor-pointer border border-transparent hover:border-green-100"
                            >
                              <LuLayoutDashboard size={20} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View */}
            <div className="md:hidden divide-y divide-slate-100">
              {data &&
                data.map((labour) => (
                  <div key={labour.id} className="p-6 bg-white/40">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white text-xl font-bold">
                          {labour.labourName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-600 text-lg leading-tight">
                            {labour.labourName}
                          </h3>
                          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase tracking-tighter mt-1">
                            <Calendar size={12} strokeWidth={3} />
                            {new Date(labour.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Link
                          title="Preview Labour?"
                          to={`/preview-labour/${labour.id}`}
                          className="p-2 text-slate-400 bg-white rounded-lg shadow-sm border border-slate-100  hover:text-[#007074] hover:bg-[#c5fdff] hover:border-[#c5fdff] cursor-pointer"
                        >
                          <LuLayoutDashboard size={20} />
                        </Link>

                        <Link
                          to={`/update-labour/${labour.id}`}
                          className="p-2 text-slate-400 bg-white rounded-lg shadow-sm border border-slate-100  hover:text-[#2a7400] hover:bg-[#e9ffc5] hover:border-[#e9ffc5] cursor-pointer"
                        >
                          <RiFileEditLine size={18} />
                        </Link>
                        <button
                          onClick={() => onDelete(labour.id)}
                          className="p-2 text-slate-500 bg-white rounded-lg shadow-sm border border-slate-100 hover:text-rose-600 hover:bg-rose-200 hover:border-rose-200 cursor-pointer"
                        >
                          <BsTrash size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-[12px] font-semibold text-slate-500 mb-1">
                          Contact
                        </p>
                        <p className="text-sm font-bold text-slate-600">
                          {labour.phoneNumber}
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-[12px] font-semibold text-slate-500 mb-1">
                          Rate
                        </p>
                        <p className="text-sm font-black text-[#2e9904]">
                          ₹{labour.dailyWage}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LabourManagementTable;
