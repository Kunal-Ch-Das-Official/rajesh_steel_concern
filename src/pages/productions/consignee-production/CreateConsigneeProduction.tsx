import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { Calendar } from "primereact/calendar";
import { ArrowLeft, Globe, Layers } from "lucide-react";
import { useSearchParams } from "react-router-dom";

// Assuming these are your custom components based on previous context
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import envConfig from "../../../config/envConfig";
import apiUrl from "../../../apis/apiUrl";

export interface TypeMetaInfo {
  consigneeId: string;
  deliveryDate: Date | string | null;
  location: string;
  quantity: number;
  quantityType: "NOS" | "SET";
  rate: number;
  startDate: Date | string | null;
  state: string;
  totalStage: number;
}

// ... existing imports

const CreateConsigneeProduction: React.FC = () => {
  const [searchParams] = useSearchParams();
  const metaInfo = searchParams.get("metaInfo");

  // Parse metaInfo safely
  const rawMaterialData: TypeMetaInfo | null = React.useMemo(() => {
    try {
      return metaInfo ? JSON.parse(metaInfo) : null;
    } catch (e) {
      console.error("Failed to parse metaInfo", e);
      return null;
    }
  }, [metaInfo]);

  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();

  // State Management
  const [location, setLocation] = useState("");
  const [quantity, setQuantity] = useState<number>(0);
  const [quantityType, setQuantityType] = useState<"SET" | "NOS">("NOS");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [deliveryDate, setDeliveryDate] = useState<Date | null>(null);
  const [totalStages, setTotalStages] = useState<number>(0);
  const [state, setState] = useState("");
  const [rate, setRate] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  // 1. Set Default Values from rawMaterialData
  useEffect(() => {
    if (rawMaterialData) {
      setLocation(rawMaterialData.location || "");
      setQuantity(rawMaterialData.quantity || 0);
      setQuantityType(rawMaterialData.quantityType || "NOS");
      setState(rawMaterialData.state || "");
      setRate(rawMaterialData.rate || 0);
      setTotalStages(rawMaterialData.totalStage || 0);

      // Handle dates if they exist in metaInfo
      if (rawMaterialData.startDate) {
        setStartDate(new Date(rawMaterialData.startDate));
      }
      if (rawMaterialData.deliveryDate) {
        setDeliveryDate(new Date(rawMaterialData.deliveryDate));
      }
    }
  }, [rawMaterialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !deliveryDate) {
      return toast.error("Please select both start and delivery dates");
    }

    setLoading(true);
    try {
      const response = await apiUrl.post(
        `${envConfig.CREATE_SINGLE_CONSIGNEE_WISE_PRODUCTION_URL}/${recordId}`,
        {
          consigneeId: rawMaterialData?.consigneeId,
          location,
          quantity,
          quantityType,
          startDate,
          deliveryDate,
          totalStages,
          state,
          rate,
        },
      );

      if (response.data) {
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.message}</p>
          </div>,
        );
        navigate(-1);
      } else {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-500">
              An unexpected error occurred, Please try again.
            </p>
          </div>,
        );
      }
    } catch (error: unknown) {
      toast.error(
        <div>
          <strong className="text-rose-600">Failed!</strong>
          <p className="text-xs text-gray-500">{(error as Error).message}</p>
        </div>,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-600"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              Create Consignee Allocation
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Production ID:{" "}
              <span className="font-mono text-blue-600">
                #{recordId?.slice(-8)}
              </span>
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-4xl border border-slate-200/60 shadow-xl overflow-hidden"
      >
        <div className="p-8 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-blue-500 uppercase tracking-widest flex items-center gap-2">
                <Globe size={14} /> Destination Details
              </h3>

              <TextInput
                defaultText={location} // Passing the state as default
                inputLabel="Location"
                textValue={setLocation}
                placeHolderText="e.g. Mumbai Warehouse"
                isRequired={true}
                fieldId="location"
              />

              <TextInput
                defaultText={state} // Passing the state as default
                inputLabel="State"
                textValue={setState}
                placeHolderText="e.g. Maharashtra"
                isRequired={true}
                fieldId="consignee_state"
              />
            </div>

            <div className="space-y-6">
              <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                <Layers size={14} /> Production Metrics
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <NumberInput
                  defaultNumber={Number(rawMaterialData?.quantity)} // Passing the state as default
                  inputLabel="Quantity"
                  numberValue={setQuantity}
                  placeHolderText="0"
                  isRequired
                  fieldId="quantity"
                />

                <div className="flex flex-col">
                  <label className="text-sm font-medium text-slate-700 mb-2">
                    Unit
                  </label>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    {["NOS", "SET"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setQuantityType(type as "SET" | "NOS")}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                          quantityType === type
                            ? "bg-white text-blue-600 shadow-sm"
                            : "text-slate-500"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <NumberInput
                defaultNumber={rate}
                inputLabel="Rate (₹)"
                numberValue={setRate}
                placeHolderText="0.00"
                isRequired
                fieldId="rate"
              />

              <NumberInput
                defaultNumber={totalStages}
                inputLabel="Total Process Stages"
                numberValue={setTotalStages}
                placeHolderText="e.g. 5"
                isRequired
                fieldId="total_stages"
              />
            </div>

            <div className="md:col-span-2 pt-4 border-t border-slate-50 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="w-full">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Start Date *
                </label>
                <Calendar
                  value={startDate}
                  onChange={(e) => setStartDate(e.value as Date)}
                  showIcon
                  dateFormat="dd/mm/yy"
                  className="w-full"
                  placeholder="Enter start date"
                />
              </div>

              <div className="w-full">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Delivery Date *
                </label>
                <Calendar
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.value as Date)}
                  showIcon
                  minDate={startDate || undefined}
                  dateFormat="dd/mm/yy"
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-white transition-all"
          >
            Discard Changes
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-10 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-blue-600 transition-all shadow-xl disabled:opacity-50"
          >
            {loading ? "Processing..." : "Save Record"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateConsigneeProduction;
