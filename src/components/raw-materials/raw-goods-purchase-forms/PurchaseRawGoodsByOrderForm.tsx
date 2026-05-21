import React, { type Dispatch, type SetStateAction } from "react";
import { ShoppingBag, Truck, Save } from "lucide-react";
import { Calendar as PrimeCalendar } from "primereact/calendar";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";

interface TypePurchaseRawGoodsByOrderForm {
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  purchaseDate: Date | null;
  setPurchaseDate: Dispatch<SetStateAction<Date | null>>;
  setQuantity: Dispatch<SetStateAction<number>>;
  setQuantityWeight: Dispatch<SetStateAction<number>>;
  setSellerName: Dispatch<SetStateAction<string>>;
  setItemMovedTo: Dispatch<SetStateAction<string>>;
  isLoading: boolean;
}

const PurchaseRawGoodsByOrderForm: React.FC<
  TypePurchaseRawGoodsByOrderForm
> = ({
  handleSubmit,
  purchaseDate,
  setPurchaseDate,
  setQuantity,
  setQuantityWeight,
  setSellerName,
  setItemMovedTo,
  isLoading,
}) => {
  return (
    <div className="max-w-2xl mx-auto my-6">
      <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
        {/* Compact Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ShoppingBag size={18} className="text-blue-600" />
              Raw Goods Purchase
            </h2>
            <p className="text-xs text-slate-500">
              Inventory Management System
            </p>
          </div>
          <div className="hidden sm:block">
            <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-full uppercase tracking-wider">
              New Entry
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Main Grid: Date and Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <label className="text-xs font-bold text-slate-700 ml-0.5 flex items-center gap-1">
                Purchase Date <span className="text-red-500">*</span>
              </label>
              <PrimeCalendar
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.value as Date | null)}
                showIcon
                placeholder="Select date"
                className="w-full h-10 text-sm"
                inputClassName="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1.5 grid grid-cols-2 gap-2">
              <NumberInput
                defaultNumber={undefined}
                inputLabel="Quantity (Units)"
                numberValue={setQuantity}
                placeHolderText="Enter Qty"
                isRequired={false}
                fieldId="purchase_quantity"
              />
              <NumberInput
                defaultNumber={undefined}
                inputLabel="Quantity (Weight)"
                numberValue={setQuantityWeight}
                placeHolderText="e.g. in kg "
                isRequired={false}
                fieldId="purchase_quantity"
              />
            </div>
          </div>

          <div className="h-px bg-slate-100" />

          {/* Logistics Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <TextInput
                defaultText={undefined}
                inputLabel="Seller / Vendor"
                textValue={setSellerName}
                placeHolderText="Supplier name"
                isRequired={true}
                fieldId="seller_name"
              />
            </div>
            <div className="space-y-1.5">
              <TextInput
                defaultText={undefined}
                inputLabel="Storage Location"
                textValue={setItemMovedTo}
                placeHolderText="e.g. Rack A-1"
                isRequired={true}
                fieldId="item_moved_to"
              />
            </div>
          </div>

          {/* Compact Info Box */}
          <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-3">
            <Truck size={16} className="text-blue-500 mt-0.5" />
            <p className="text-[11px] text-blue-700 leading-relaxed">
              Ensure the <strong>Storage Location</strong> is verified before
              confirming. The stock levels will be updated instantly upon
              submission.
            </p>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors border border-transparent hover:bg-slate-50 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {isLoading ? (
                "Saving..."
              ) : (
                <>
                  <Save size={16} />
                  Confirm Purchase
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PurchaseRawGoodsByOrderForm;
