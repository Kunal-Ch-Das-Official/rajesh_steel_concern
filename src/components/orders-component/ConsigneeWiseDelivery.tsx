import React from "react";
import { Calendar } from "primereact/calendar";
import { type Dispatch, type SetStateAction } from "react";
import type { TypeDeliveryTimelineDetails } from "./PurchaseOrderForm";

interface Props {
  index: number;
  timelineItem: TypeDeliveryTimelineDetails;
  setDeliveryTimelineDetails: Dispatch<SetStateAction<TypeDeliveryTimelineDetails[]>>;
  // defaultDateValue is no longer needed as a prop logic gate
}

const ConsigneeWiseDelivery: React.FC<Props> = ({
  index,
  timelineItem,
  setDeliveryTimelineDetails,
}) => {
  const updateField = (field: keyof TypeDeliveryTimelineDetails, value: any) => {
    setDeliveryTimelineDetails((prev) => {
      const newState = [...prev];
      // Create a shallow copy of the object at this index to maintain immutability
      newState[index] = { ...newState[index], [field]: value };
      return newState;
    });
  };

  // Helper to ensure PrimeReact always gets a Date object
  const dateValue = timelineItem.deliveryDate 
    ? new Date(timelineItem.deliveryDate) 
    : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr_80px_1.5fr] gap-4 items-center bg-slate-50/50 p-4 rounded-xl border border-slate-100 hover:bg-white transition-colors">
      <div className="font-semibold text-slate-700 text-sm truncate">
        {timelineItem.location}
      </div>

      <input
        type="number"
        value={timelineItem.quantity}
        onChange={(e) => updateField("quantity", Number(e.target.value))}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-400"
      />

      <div className="flex justify-center">
        <div className="text-slate-500 font-bold text-[10px] bg-slate-200/50 w-full text-center py-2 rounded uppercase">
          {timelineItem.quantityType}
        </div>
      </div>

      <Calendar
        value={dateValue} // Use the helper variable
        onChange={(e) => updateField("deliveryDate", e.value)}
        showIcon
        dateFormat="dd/mm/yy"
        placeholder="Select Date"
        className="w-full"
        inputClassName="text-sm py-2 px-3 rounded-lg border border-slate-200"
      />
    </div>
  );
};


export default ConsigneeWiseDelivery