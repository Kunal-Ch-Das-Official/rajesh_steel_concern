import React, { type Dispatch, type SetStateAction } from "react";
import { ShoppingBag, Package, Truck } from "lucide-react"; // Optional: For icons
import { Calendar as PrimeCalendar } from "primereact/calendar";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import PurchaseOrderSuggestion from "../../../utils/ledger-input/PurchaseOrderSuggestion";

interface TypePurchaseRawGoodsForm {
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  setPurchaseOrderId: Dispatch<SetStateAction<string>>;
  purchaseDate: Date | null;
  setPurchaseDate: Dispatch<SetStateAction<Date | null>>;
  setQuantity: Dispatch<SetStateAction<number>>;
  setSellerName: Dispatch<SetStateAction<string>>;
  setItemMovedTo: Dispatch<SetStateAction<string>>;
  isLoading: boolean;
}

const PurchaseRawGoodsForm: React.FC<TypePurchaseRawGoodsForm> = ({
  handleSubmit,
  setPurchaseOrderId,
  purchaseDate,
  setPurchaseDate,
  setQuantity,
  setSellerName,
  setItemMovedTo,
  isLoading,
}) => {
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">
          Record Raw Goods Purchase
        </h2>
        <p className="text-slate-500">
          Log new incoming materials and update inventory levels.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Section 1: Purchase Context */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-blue-600 font-semibold">
            <ShoppingBag size={18} />
            <h3>Order Information</h3>
          </div>
          <div className="w-full gap-6">
            <PurchaseOrderSuggestion
              onSelect={(item) => setPurchaseOrderId(item.id)}
              // setIsUnselected={}
              inputLabel="Select Purchase Order"
              isRequired={true}
              fieldId="purchase_order_id"
              placeHolderText="PO-XXXXX"
            />
          </div>
        </section>

        <hr className="border-slate-100" />

        {/* Section 2: Material Details */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-blue-600 font-semibold">
            <Package size={18} />
            <h3>Quantity & Purchase Date</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <NumberInput
              defaultNumber={undefined}
              inputLabel="Quantity (Nos)"
              numberValue={setQuantity}
              placeHolderText="Enter units purchased"
              isRequired={true}
              fieldId="purchase_quantity"
            />

            <div className="w-full my-1">
              <h4 className="text-sm mb-2 flex gap-1 text-gray-700 font-medium">
                <span>Material Purchase Date</span>

                <span className="text-rose-500">*</span>
              </h4>

              <PrimeCalendar
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.value as Date | null)}
                showIcon
                placeholder="Select purchase date"
                className="w-full"
                inputClassName="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>
          </div>
        </section>

        <hr className="border-slate-100" />

        {/* Section 3: Logistics */}
        <section>
          <div className="flex items-center gap-2 mb-4 text-blue-600 font-semibold">
            <Truck size={18} />
            <h3>Vendor & Logistics</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextInput
              inputLabel="Seller Name"
              defaultText={undefined}
              textValue={setSellerName}
              placeHolderText="Vendor/Supplier Name"
              isRequired={true}
              fieldId="seller_name"
            />
            <TextInput
              inputLabel="Item Moved To"
              defaultText={undefined}
              textValue={setItemMovedTo}
              placeHolderText="Warehouse/Location"
              isRequired={true}
              fieldId="item_moved_to"
            />
          </div>
        </section>

        {/* Form Actions */}
        <div className="pt-4 flex items-center justify-end gap-4">
          <button
            type="button"
            className="px-6 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="cursor-pointer px-8 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Processing..." : "Confirm Purchase"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PurchaseRawGoodsForm;
