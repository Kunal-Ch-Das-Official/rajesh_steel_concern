import React, { type Dispatch, type SetStateAction } from "react";
import { Package, Truck } from "lucide-react";
// Assuming these are from PrimeReact or a similar library based on your usage
import { Calendar } from "primereact/calendar";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import TextArea from "../../../utils/ui/form-utils/inputs/TextArea";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import { IoEnterOutline } from "react-icons/io5";

interface TypeAddReceiptFormProps {
  sentQty?: string;
  setTransportProviderName: Dispatch<SetStateAction<string>>;
  setTruckNumber: Dispatch<SetStateAction<string>>;
  setReceivedQuantity: Dispatch<SetStateAction<number>>;
  setRejectedQuantity: Dispatch<SetStateAction<number>>;
  goodsReceivedDate: Date | null;
  setGoodsReceivedDate: Dispatch<SetStateAction<Date | null>>;
  setRemarks: Dispatch<SetStateAction<string>>;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

const AddReceiptForm: React.FC<TypeAddReceiptFormProps> = ({
  sentQty,
  setTransportProviderName,
  setTruckNumber,
  setReceivedQuantity,
  setRejectedQuantity,
  goodsReceivedDate,
  setGoodsReceivedDate,
  setRemarks,
  handleSubmit,
}) => {
  return (
    <div className="bg-[#F8FAFC] flex justify-center items-start">
      <div className="w-full max-w-3xl">
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
          {/* Form Header */}
          <div className="bg-slate-900 p-10 text-white relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
                Inventory Management
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">
                Record Vendor Receipt
              </h2>
              <p className="text-slate-400 text-sm mt-2 font-medium">
                Log incoming material and quality inspection results.
              </p>
            </div>
            <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
          </div>

          <form className="p-8 md:p-12 space-y-10" onSubmit={handleSubmit}>
            {/* Section 1: Logistics Information */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                  <Truck size={16} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Logistics Details
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextInput
                  defaultText={undefined}
                  inputLabel="Transport Provider"
                  textValue={setTransportProviderName}
                  placeHolderText="e.g. BlueDart, Self"
                  isRequired={true}
                  fieldId="transport_provider"
                />
                <TextInput
                  defaultText={undefined}
                  inputLabel="Truck / Vehicle Number"
                  textValue={setTruckNumber}
                  placeHolderText="MH 12 AB 1234"
                  isRequired={true}
                  fieldId="truck_number"
                />
              </div>
            </div>

            {/* Section 2: Quantity & Quality */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                  <Package size={16} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Quantity & Quality
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="goods_receive_date"
                    className={`block mt-1 mb-2 text-sm font-medium text-gray-600`}
                  >
                    Select Received Date
                    {""}
                    <span className="text-rose-500 ml-2">*</span>
                  </label>
                  <Calendar
                    value={goodsReceivedDate}
                    onChange={(e) =>
                      setGoodsReceivedDate(e.value as Date | null)
                    }
                    showIcon
                    placeholder="Select Date"
                    className="w-full custom-calendar"
                    id="goods_receive_date"
                    // inputClassName="w-full px-5 py-3 rounded-2xl bg-slate-50 border-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="space-y-2 w-full">
                  {/* 3. Logic Fix: Removed hardcoded 'number' prop so user can type freely */}
                  <NumberInput
                    inputLabel="Received Qty"
                    defaultNumber={undefined}
                    numberValue={(val) => setReceivedQuantity(val)}
                    placeHolderText={`Max: ${sentQty}`}
                    isRequired={true}
                    fieldId="received_quantity"
                  />
                  <p className="text-[10px] text-slate-400 px-1">
                    Max Quantity Limit {" "}
                    <span className="font-bold text-blue-600">{sentQty}</span>{" "}
                    Nos
                  </p>
                </div>

                <NumberInput
                  defaultNumber={undefined}
                  inputLabel="Rejected Qty"
                  numberValue={setRejectedQuantity}
                  placeHolderText="0"
                  isRequired={true}
                  fieldId="rejected_quantity"
                />
              </div>
            </div>

            {/* Section 3: Remarks */}
            <div className="space-y-2">
              <TextArea
                textareaLabel="Receipt Remarks"
                defaultText={undefined}
                onChange={setRemarks}
                placeHolderText="Please enter where item goes from this vendor."
                isRequired={false}
                fieldId="receipt_remarks_textarea"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-6 flex items-center justify-around gap-4 border-t border-slate-50">
              <ThemeBtn
                btnType="submit"
                handleBtnClick={undefined}
                btnText="Create Record"
                iconsLogo={<IoEnterOutline className="text-lg" />}
              />
            </div>
          </form>
        </div>

        <p className="text-center mt-8 text-slate-400 text-[10px] font-medium uppercase tracking-[0.2em]">
          Secure Database Entry • {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
};

export default AddReceiptForm;
