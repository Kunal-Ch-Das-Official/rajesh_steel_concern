import { Send, ClipboardList, Truck, MessageSquare } from "lucide-react";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import { Calendar } from "primereact/calendar";
import TextArea from "../../../utils/ui/form-utils/inputs/TextArea";
import type { Dispatch, SetStateAction } from "react";
import VendorSuggestion from "../../../utils/ledger-input/VendorSuggestion";

interface TypeGoodsSentRecordForm {
  plannedQty?: string;
  maxLimit?: string;
  setVendorId: Dispatch<SetStateAction<string>>;
  setQuantitySent: Dispatch<SetStateAction<number>>;
  setRate: Dispatch<SetStateAction<number>>;
  setExpectedDays: Dispatch<SetStateAction<number>>;
  sentDate: Date | null; // Renamed for consistency
  setSentDate: Dispatch<SetStateAction<Date | null>>;
  setRemarks: Dispatch<SetStateAction<string>>; // New field
  setTransportProvider: Dispatch<SetStateAction<string>>; // New field
  setTruckNumber: Dispatch<SetStateAction<string>>; // New field
  handleOnSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
}

const GoodsSentRecordForm: React.FC<TypeGoodsSentRecordForm> = ({
  plannedQty,
  maxLimit,
  setVendorId,
  setQuantitySent,
  setRate,
  setExpectedDays,
  sentDate,
  setSentDate,
  setRemarks,
  setTransportProvider,
  setTruckNumber,
  handleOnSubmit,
}) => {
  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 md:p-12 font-sans relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-indigo-100/50 rounded-full blur-[100px]" />

      <div className="w-full max-w-4xl bg-white/80 backdrop-blur-xl rounded-4xl shadow-[0_32px_64px_-15px_rgba(15,23,42,0.1)] overflow-hidden border border-white/20 relative z-10">
        {/* Header */}
        <div className="bg-linear-to-br from-[#1e293b] via-[#0f172a] to-[#1e3a8a] p-10 text-white relative">
          <div className="flex justify-between items-start">
            <div>
              <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full border border-blue-500/30">
                Logistics Module
              </span>
              <h2 className="text-4xl font-extrabold tracking-tight mt-4">
                Dispatch <span className="text-blue-400">Inventory</span>
              </h2>
              <p className="text-slate-400 mt-2 max-w-md font-medium">
                Log outbound production items and establish vendor timelines
                with precision.
              </p>
            </div>
            <div className="hidden md:block opacity-20">
              <ClipboardList size={80} />
            </div>
          </div>
        </div>

        <form className="p-8 md:p-12 space-y-10" onSubmit={handleOnSubmit}>
          {/* Section: Primary References */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-5 w-1 bg-blue-600 rounded-full"></div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Vendor Info
                </h3>
              </div>

              {/* //* ----- Vendor suggestion component -------- */}

              <VendorSuggestion
                inputLabel="Select Vendor"
                onSelect={(item) => setVendorId(item.id)}
                placeHolderText="VEND-XXXX"
                isRequired
                fieldId="vendor_id"
              />
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-5 w-1 bg-blue-600 rounded-full"></div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Timeline
                </h3>
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-slate-700 mb-2">
                  Dispatch Date <span className="text-rose-500">*</span>
                </label>
                <Calendar
                  id="sentDate"
                  value={sentDate}
                  onChange={(e) => setSentDate(e.value as Date | null)}
                  showIcon
                  placeholder="Select Date"
                  className="w-full h-11"
                  inputClassName="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                />
              </div>
            </div>
          </section>

          {/* Section: Metrics & Valuation */}
          <section className="bg-slate-50/50 py-6 rounded-2xl border border-slate-100 space-y-6">
            <div className="flex items-center gap-2">
              <div className="h-5 w-1 bg-blue-600 rounded-full"></div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Metrics & Valuation
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="space-y-2 w-full">
              {/* 3. Logic Fix: Removed hardcoded 'number' prop so user can type freely */}
              <NumberInput
                inputLabel="Dispatch Quantity"
                defaultNumber={undefined}
                numberValue={(val) => setQuantitySent(val)}
                placeHolderText={`Max: ${plannedQty}`}
                isRequired={true}
                fieldId="quantitySent"
              />
              <p className="text-[10px] text-slate-400 px-1">
                Max Quantity Limit:{" "}
                <span className="font-bold text-blue-600">{plannedQty}</span> Nos
              </p>
            </div>

              <NumberInput
                defaultNumber={undefined}
                inputLabel="Rate / Piece"
                numberValue={setRate}
                placeHolderText="0.00"
                isRequired
                fieldId="rate"
              />

                          <div className="space-y-2 w-full">
              {/* 3. Logic Fix: Removed hardcoded 'number' prop so user can type freely */}
              <NumberInput
                inputLabel="Expected Days"
                defaultNumber={undefined}
                numberValue={(val) => setExpectedDays(val)}
                placeHolderText={`Max: ${maxLimit}`}
                isRequired={true}
                fieldId="expectedDays"
              />
              <p className="text-[10px] text-slate-400 px-1">
                Max Quantity Limit:{" "}
                <span className="font-bold text-blue-600">{maxLimit}</span> Nos
              </p>
            </div>
            </div>
          </section>

          {/* Section: Transport Details (New based on Controller) */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Truck size={18} className="text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Transport Logistics
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextInput
                defaultText={undefined}
                inputLabel="Transport Provider"
                textValue={setTransportProvider}
                placeHolderText="e.g. DHL, BlueDart"
                fieldId="transportProvider"
                isRequired={true}
              />
              <TextInput
                defaultText={undefined}
                inputLabel="Truck / Vehicle Number"
                textValue={setTruckNumber}
                placeHolderText="ABC-1234"
                fieldId="truckNumber"
                isRequired={true}
              />
            </div>
          </section>

          {/* Section: Remarks */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare size={18} className="text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Additional Remarks
              </h3>
            </div>
            <TextArea
              defaultText={undefined}
              isRequired={false}
              textareaLabel="Notes / Special Instructions"
              onChange={setRemarks}
              placeHolderText="Enter any specific details regarding this shipment..."
              fieldId="remarks"
            />
          </section>

          {/* Action Area */}
          <div className="pt-8 border-t border-slate-100 flex flex-col items-center gap-6">
            <button
              type="submit"
              className="cursor-pointer group w-full md:w-auto md:min-w-[280px] bg-[#0f172a] hover:bg-blue-600 text-white font-bold py-4 px-8 rounded-2xl shadow-xl shadow-blue-900/10 transition-all duration-500 transform hover:-translate-y-1 flex items-center justify-center gap-3 active:scale-95"
            >
              <Send className="h-5 w-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
              <span>Authorize Dispatch</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GoodsSentRecordForm;
