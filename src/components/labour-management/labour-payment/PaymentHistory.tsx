import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  HiOutlineDocumentDownload,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineCalendar,
  HiX,
} from "react-icons/hi";
import type { TypeLabourPayment } from "../../../pages/labours/PaymentVoucher";

// Custom styles to "lite" up the react-datepicker to match your premium theme
const datePickerCustomStyles = `
  .react-datepicker { border: none; font-family: inherit; border-radius: 16px; shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
  .react-datepicker__header { background: white; border-bottom: none; }
  .react-datepicker__day--selected, .react-datepicker__day--in-range { background-color: #2563eb !important; border-radius: 8px; }
  .react-datepicker__day--in-selecting-range { background-color: #dbeafe !important; color: #2563eb !important; }
`;

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface Props {
  payment: TypeLabourPayment[];
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  onDateRangeFilter: (startDate: Date | null, endDate: Date | null) => void;
}

const PaymentHistory: React.FC<Props> = ({
  payment,
  pagination,
  onPageChange,
  onDateRangeFilter,
}) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    null,
    null,
  ]);
  const [startDate, endDate] = dateRange;

  const formatCurrency = (val: string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(parseFloat(val));

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const handleClearFilter = () => {
    setDateRange([null, null]);
    onDateRangeFilter(null, null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 bg-[#f8fafc] min-h-screen">
      <style>{datePickerCustomStyles}</style>

      {/* Balanced Header & Advanced Range Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 tracking-tight">
            Labour Payments
          </h2>
          <p className="text-sm text-slate-500 mt-0.5 font-medium">
            Manage and track weekly disbursement vouchers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative group">
            <HiOutlineCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 z-10" />
            <DatePicker
              selectsRange={true}
              startDate={startDate}
              endDate={endDate}
              onChange={(update) => {
                setDateRange(update);
                if (update[0] && update[1]) {
                  onDateRangeFilter(update[0], update[1]);
                }
              }}
              isClearable={false}
              placeholderText="Select Date Range (From - To)"
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all outline-none w-[280px] shadow-sm cursor-pointer"
            />
            {(startDate || endDate) && (
              <button
                onClick={handleClearFilter}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 transition-colors"
              >
                <HiX />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Table: Hidden on Mobile */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Date Issued
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Working Period
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Hours
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Amount
              </th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {payment.length > 0 ? (
              payment.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  <td className="px-6 py-5 text-sm text-slate-600 font-medium">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="px-6 py-5">
                    <div className="text-sm text-slate-700 font-medium">
                      {formatDate(item.startDate)} — {formatDate(item.endDate)}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-tighter">
                      ID: {item.id.slice(0, 8)}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className="text-sm text-slate-600 bg-slate-100 px-3 py-1 rounded-lg font-medium">
                      {item.totalHours}h
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm font-semibold text-slate-900">
                    {formatCurrency(item.totalPayment)}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <a
                      href={item.paymentVoucher.accessUrl}
                      target="_blank"
                      className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm transition-colors"
                    >
                      <HiOutlineDocumentDownload className="text-lg" /> Voucher
                    </a>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-slate-400 text-sm"
                >
                  No records found for the selected range.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile View: Hidden on Desktop */}
      <div className="md:hidden space-y-4">
        {payment.map((item) => (
          <div
            key={item.id}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm"
          >
            {/* ... (Mobile card code same as before, ensuring fonts stay medium/semibold) */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">
                  {formatDate(item.createdAt)}
                </span>
                <h4 className="text-sm font-semibold text-slate-800 mt-1">
                  {formatDate(item.startDate)} - {formatDate(item.endDate)}
                </h4>
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-slate-900">
                  {formatCurrency(item.totalPayment)}
                </p>
                <p className="text-[11px] text-slate-400 font-medium">
                  {item.totalHours} Hours
                </p>
              </div>
            </div>
            <a
              href={item.paymentVoucher.accessUrl}
              target="_blank"
              className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-medium transition-transform active:scale-95"
            >
              <HiOutlineDocumentDownload className="text-lg" /> Download Voucher
            </a>
          </div>
        ))}
      </div>

      {/* Pagination Logic */}
      <div className="mt-8 flex items-center justify-between px-2">
        <p className="text-sm text-slate-500 font-medium">
          Showing{" "}
          <span className="text-slate-900 font-semibold">{payment.length}</span>{" "}
          of{" "}
          <span className="text-slate-900 font-semibold">
            {pagination.total}
          </span>{" "}
          records
        </p>
        <div className="flex items-center gap-2">
          <button
            disabled={pagination.page === 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 disabled:opacity-30 hover:bg-slate-50 shadow-sm transition-all"
          >
            <HiOutlineChevronLeft className="text-lg" />
          </button>
          <div className="flex items-center gap-1">
            {[...Array(pagination.totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => onPageChange(i + 1)}
                className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all ${pagination.page === i + 1 ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            disabled={pagination.page === pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 disabled:opacity-30 hover:bg-slate-50 shadow-sm transition-all"
          >
            <HiOutlineChevronRight className="text-lg" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;
