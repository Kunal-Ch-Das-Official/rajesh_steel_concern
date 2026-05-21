import { useState } from "react";
import { Truck, Send, X, Info, PackagePlus, Loader2 } from "lucide-react";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import DatePickerInput from "../../../utils/ui/form-utils/inputs/DatePickerInput";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";

interface ResendToVendorModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendorProductionId?: string;
  vendorName?: string;
  remainingQty: number;
}

const ResendToVendorModal = ({
  isOpen,
  onClose,
  vendorProductionId,
  vendorName,
  remainingQty,
}: ResendToVendorModalProps) => {
  // 1. Initialize sentQty with undefined if you want the user to type it,
  // or remainingQty if you want it pre-filled.
  const [sentDate, setSentDate] = useState<Date | null>(new Date());
  const [sentQty, setSentQty] = useState<number | undefined>(undefined);
  const [remarks, setRemarks] = useState<string>("");
  const [truckNumber, setTruckNumber] = useState<string>("");
  const [transportProvider, setTransportProvider] = useState<string>("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 2. Validation Guard
    if (!sentQty || sentQty <= 0) {
      return toast.warn("Please enter a valid Dispatch Quantity");
    }
    if (sentQty > remainingQty) {
      return toast.error(
        `Quantity cannot exceed remaining balance (${remainingQty})`,
      );
    }
    if (!sentDate) {
      return toast.warn("Please select a dispatch date");
    }

    const payload = {
      sentDate,
      sentQty,
      remarks,
      truckNumber,
      transportProvider,
    };

    try {
      setLoading(true);
      const response = await apiUrl.post(
        `${envConfig.GOODS_RESENT_VENDOR_RECORD_URL}/${vendorProductionId}`,
        payload,
        { withCredentials: true },
      );

      if (response.data) {
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.message}</p>
          </div>,
        );
        onClose();
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      <div className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-white/80 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg">
              <PackagePlus size={22} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800 tracking-tight">
                Dispatch to Vendor
              </h3>
              <p className="text-xs font-medium text-blue-500">{vendorName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-50 text-slate-400 rounded-xl"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="space-y-2 w-full">
              {/* 3. Logic Fix: Removed hardcoded 'number' prop so user can type freely */}
              <NumberInput
                inputLabel="Dispatch Quantity"
                defaultNumber={undefined}
                numberValue={(val) => setSentQty(val)}
                placeHolderText={`Max: ${remainingQty}`}
                isRequired={true}
                fieldId="vendor_sent_qty"
              />
              <p className="text-[10px] text-slate-400 px-1">
                Remaining Balance:{" "}
                <span className="font-bold text-blue-600">{remainingQty}</span>
              </p>
            </div>

            <div className="space-y-2 w-full">
              <DatePickerInput
                inputLabel="Dispatch Date"
                fieldId="processStartDate"
                isRequired
                value={sentDate}
                onChange={setSentDate}
              />
            </div>
          </div>

          <div className="bg-slate-50/50 p-5 rounded-3xl border border-slate-100 space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Truck size={14} className="text-blue-500" /> Logistics Details
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                defaultText={undefined}
                inputLabel="Transport Provider"
                textValue={setTransportProvider}
                placeHolderText="e.g. Self, Blue Dart"
                isRequired={true}
                fieldId="vendor_transport_provider"
              />
              <TextInput
                defaultText={undefined}
                inputLabel="Truck / Vehicle No."
                textValue={setTruckNumber}
                placeHolderText="UP 16 AT 0000"
                isRequired={true}
                fieldId="vendor_truck_no"
              />
            </div>
          </div>

          <TextInput
            defaultText={undefined}
            inputLabel="Additional Remarks"
            textValue={setRemarks}
            placeHolderText="Any specific instructions..."
            isRequired={false}
            fieldId="vendor_sent_remarks"
          />

          <div className="flex gap-3 p-4 bg-blue-50/50 border border-blue-100 rounded-2xl">
            <Info size={18} className="text-blue-500 shrink-0" />
            <p className="text-[11px] font-medium text-blue-700 leading-relaxed">
              Ensure the Dispatch Quantity matches the physical load for
              accurate reporting.
            </p>
          </div>

          <div className="pt-2 flex items-center gap-4">
            <div className="flex-1">
              <ThemeBtn
                btnType="submit"
                btnText={loading ? "Processing..." : "Confirm & Send"}
                // disabled={loading}
                iconsLogo={
                  loading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )
                }
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResendToVendorModal;
