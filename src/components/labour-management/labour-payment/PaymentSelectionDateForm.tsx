import React, { type Dispatch, type SetStateAction } from "react";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import { MdOutlineCreateNewFolder } from "react-icons/md";
import DatePickerInput from "../../../utils/ui/form-utils/inputs/DatePickerInput";

interface TypePaymentSelectionDateForm {
  handleSubmit: React.FormEventHandler<HTMLFormElement>;
  startDate: Date | null;
  setStartDate: Dispatch<SetStateAction<Date | null>>;
  endDate: Date | null;
  setEndDate: Dispatch<SetStateAction<Date | null>>;
}

const PaymentSelectionDateForm: React.FC<TypePaymentSelectionDateForm> = ({
  handleSubmit,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
}) => {
  return (
    <div className="w-full bg-linear-to-r from-emerald-50 via-teal-50 to-emerald-50 border-b border-emerald-100/50 shadow-sm py-8 px-6 mb-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-emerald-900 tracking-tight flex items-center gap-2">
            <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
            Voucher Generation Console
          </h2>
          <p className="text-xs text-emerald-600/70 font-semibold uppercase tracking-widest ml-4">
            Industrial Management System / Accounting
          </p>
        </div>

        {/* Premium Horizontal Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white/60 backdrop-blur-md border border-white shadow-xl shadow-emerald-900/5 rounded-2xl p-6 flex flex-wrap lg:flex-nowrap items-end gap-6"
        >
          {/* Start Date Container */}
          <div className="flex-1 min-w-60">
            <DatePickerInput
              inputLabel="Generation From"
              fieldId="startDateSelection"
              isRequired
              value={startDate}
              onChange={setStartDate}
            />
          </div>

          {/* Range Indicator - Aesthetic Only */}
          <div className="hidden lg:flex items-center pb-3 text-emerald-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </div>

          {/* End Date Container */}
          <div className="flex-1 min-w-60">
            <DatePickerInput
              inputLabel="Generation To"
              fieldId="endDateSelection"
              isRequired
              value={endDate}
              onChange={setEndDate}
            />
          </div>

          {/* Action Button Container */}
          <div className="lg:w-auto w-full">
            <ThemeBtn
              btnType="submit"
              handleBtnClick={undefined}
              btnText="Generate Vouchers"
              iconsLogo={<MdOutlineCreateNewFolder className="text-xl" />}
              // Note: Passing styles via Tailwind if ThemeBtn supports className,
              // otherwise ensure ThemeBtn is styled with emerald/blue tones.
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentSelectionDateForm;
