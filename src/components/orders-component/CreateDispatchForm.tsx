import { useState, useRef, useEffect } from "react";
import { Calendar } from "primereact/calendar";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";
import TextArea from "../../utils/ui/form-utils/inputs/TextArea";
import {
  FileUp,
  Truck,
  Package,
  ClipboardList,
  FileText,
  X,
} from "lucide-react";
import type { TypePurchaseOrderDetailsResponse } from "../../types/api-response/TypeApiResponse";

type DispatchItem = {
  productId: string;
  quantity: number;
  qtyKgs: number;
  unitOfMeasure?: string;
};

const documentTypeOptions = [
  "INVOICE",
  "EWAY_BILL",
  "DELIVERY_CHALLAN",
  "TEST_CERTIFICATE",
  "PACKING_LIST",
  "PROOF_OF_DELIVERY",
  "INSPECTION_REPORT",
  "OTHER",
];

export default function CreateDispatchForm({
  purchaseOrderDetails,
}: {
  purchaseOrderDetails: TypePurchaseOrderDetailsResponse;
}) {
  // --- Refs ---
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- State ---
  const [dispatchNumber, setDispatchNumber] = useState("");
  const [transportProvider, setTransportProvider] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [lrNumber, setLrNumber] = useState("");
  const [driverContact, setDriverContact] = useState("");
  const [remarks, setRemarks] = useState("");
  const [estimatedArrival, setEstimatedArrival] = useState<Date | null>(null);

  const [items, setItems] = useState<DispatchItem[]>([]);
  const [loading, setLoading] = useState(false);

  // File & Document States
  const [files, setFiles] = useState<File[]>([]);
  const [documentTypes, setDocumentTypes] = useState<string[]>([]);
  const [customNames, setCustomNames] = useState<string[]>([]);

  useEffect(() => {
    if (purchaseOrderDetails) {
      setItems([
        {
          productId: purchaseOrderDetails.itemRelation.id,
          quantity: Number(purchaseOrderDetails.orderQuantity) || 0,
          qtyKgs:
            (Number(purchaseOrderDetails.orderQuantity) || 0) *
            (purchaseOrderDetails.itemRelation.itemWeight || 0),
          unitOfMeasure:
            purchaseOrderDetails.itemRelation.itemMeasurement || "NOS",
        },
      ]);
    }
  }, [purchaseOrderDetails]);

  const updateItem = (field: keyof DispatchItem, value: any) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[0] = { ...updated[0], [field]: value };
      return updated;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    setFiles((prev) => [...prev, ...selected]);
    setDocumentTypes((prev) => [
      ...prev,
      ...new Array(selected.length).fill("DELIVERY_CHALLAN"),
    ]);
    setCustomNames((prev) => [...prev, ...new Array(selected.length).fill("")]);

    // Fix: Reset input value so the same file can be re-uploaded if removed
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setDocumentTypes((prev) => prev.filter((_, i) => i !== index));
    setCustomNames((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCustomName = (index: number, value: string) => {
    const updated = [...customNames];
    updated[index] = value;
    setCustomNames(updated);
  };

  const handleSubmit = async () => {
    setLoading(true);
    const formData = new FormData();

    // Map labels: Use custom name if 'OTHER' is selected
    const finalDocumentLabels = documentTypes.map((type, idx) =>
      type === "OTHER" ? customNames[idx] || "OTHER_DOCUMENT" : type,
    );

    const payload = {
      dispatchNumber,
      transportProvider,
      vehicleNumber,
      lrNumber,
      driverContact,
      remarks,
      estimatedArrival: estimatedArrival?.toISOString(),
    };

    Object.entries(payload).forEach(([key, val]) => {
      if (val) formData.append(key, val);
    });

    formData.append("items", JSON.stringify(items));
    formData.append("documentTypes", JSON.stringify(finalDocumentLabels));
    files.forEach((file) => formData.append("files", file));

    try {
      const res = await fetch(
        `/api/purchase-order/dispatch/${purchaseOrderDetails.id}`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (res.ok) alert("Dispatch Created Successfully!");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8 bg-slate-50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-300 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            New Dispatch Entry
          </h1>
          <p className="text-slate-500 text-sm">
            Fill in logistics and item details for PO:{" "}
            <span className="font-semibold text-green-600">
              {purchaseOrderDetails.orderingParty}
            </span>
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className="px-4 py-2 text-sm font-medium text-slate-600
           bg-white border border-gray-400 rounded-lg hover:bg-slate-50 transition-all"
          >
            Save Draft
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-50"
          >
            {loading ? "Processing..." : "Confirm & Dispatch"}
          </button>
        </div>
      </div>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden w-full">
        <div className="p-6 border-b border-slate-50 flex items-center gap-2 text-indigo-600">
          <Package size={20} />
          <h3 className="font-semibold text-slate-800">
            Dispatch Items & Destinations
          </h3>
        </div>

        <div className="overflow-x-scroll">
          <table className="w-full text-left border-collapse overflow-x-scroll">
            <thead
              className="bg-slate-50 text-slate-500 text-[10px] 
      uppercase tracking-widest font-bold"
            >
              <tr>
                <th className="px-2 py-2">Product Details</th>
                <th className="px-2 py-2 text-center">Qty (Nos)</th>
                <th className="px-2 py-2 text-center">Weight (Kgs)</th>
                <th className="px-2 py-2 text-center">Consignee Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  {/* Product Info with Image */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-12 w-12 rounded-lg border border-slate-200 
                overflow-hidden bg-white shrink-0"
                      >
                        {purchaseOrderDetails.itemRelation.itemPhoto
                          ?.accessUrl ? (
                          <img
                            src={
                              purchaseOrderDetails.itemRelation.itemPhoto
                                .accessUrl
                            }
                            alt={purchaseOrderDetails.itemRelation.itemName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-slate-50 text-slate-300">
                            <Package size={16} />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col w-full">
                        <span className="text-sm font-bold text-slate-800 line-clamp-1">
                          {purchaseOrderDetails.itemRelation.itemName ||
                            "Unknown Product"}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          STOCK:{" "}
                          {purchaseOrderDetails.itemRelation.currentStock || 0}{" "}
                          {purchaseOrderDetails.itemRelation.itemMeasurement}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Inputs */}
                  <td className="px-4 py-2 w-32">
                    <NumberInput
                      inputLabel=""
                      isRequired={false}
                      defaultNumber={item.quantity}
                      numberValue={(v) => updateItem("quantity", v)}
                      placeHolderText="0"
                      fieldId={`q_${idx}`}
                    />
                  </td>
                  <td className="px-4 py-2 w-32">
                    <NumberInput
                      inputLabel=""
                      isRequired={false}
                      defaultNumber={item.qtyKgs}
                      numberValue={(v) => updateItem("qtyKgs", v)}
                      placeHolderText="0.00"
                      fieldId={`w_${idx}`}
                    />
                  </td>

                  {/* Consignee Info - Mapped inside a single cell to maintain layout */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-3">
                      {purchaseOrderDetails.consigneeRel &&
                      purchaseOrderDetails.consigneeRel.length > 0 ? (
                        purchaseOrderDetails.consigneeRel.map((con, cIdx) => (
                          <div className="flex flex-col gap-1" key={cIdx}>
                            <div className="flex items-center gap-1.5 text-slate-700">
                              <Truck size={14} className="text-indigo-500" />
                              <span className="text-xs font-bold uppercase tracking-tight">
                                {con.location || "No Location Set"}
                              </span>
                            </div>
                            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full w-fit">
                              {con.state || "N/A"}
                            </span>
                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">
                          No Consignee Info
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {items.length === 0 && (
            <div className="p-12 text-center text-slate-400 italic text-sm">
              No items found for this Purchase Order.
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Logistics & Items */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-6 text-indigo-600">
              <Truck size={20} />
              <h3 className="font-semibold text-slate-800">
                Logistics & Transport
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextInput
                defaultText={undefined}
                inputLabel="Dispatch Number"
                textValue={setDispatchNumber}
                placeHolderText="e.g. DISP/24/001"
                isRequired
                fieldId="disp_no"
              />
              <TextInput
                defaultText={undefined}
                isRequired={true}
                inputLabel="Transport Provider"
                textValue={setTransportProvider}
                placeHolderText="Carrier Name"
                fieldId="trans_prov"
              />
              <TextInput
                defaultText={undefined}
                isRequired={true}
                inputLabel="Vehicle Number"
                textValue={setVehicleNumber}
                placeHolderText="WB 00 XX 0000"
                fieldId="veh_no"
              />
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">
                  Estimated Arrival
                </label>
                <Calendar
                  value={estimatedArrival}
                  onChange={(e) => setEstimatedArrival(e.value as Date)}
                  className="w-full custom-calendar mt-2"
                  showIcon
                  placeholder="Estimated Delivery"
                />
              </div>
              <TextInput
                defaultText={undefined}
                inputLabel="LR / Lorry Receipt No."
                textValue={setLrNumber}
                placeHolderText="LR-000"
                fieldId="lr_no"
                isRequired={false}
              />
              <TextInput
                defaultText={undefined}
                inputLabel="Driver Contact"
                textValue={setDriverContact}
                placeHolderText="+91 00000 00000"
                fieldId="drv_cont"
                isRequired={false}
              />
            </div>
          </section>

          {/* // !Here  */}
        </div>

        {/* Right Column: Documentation & Remarks */}
        <div className="space-y-8">
          <section className="bg-white p-6 rounded-4xl border border-slate-100 shadow-sm shadow-indigo-100/20">
            <div className="flex items-center gap-2 mb-6 text-indigo-600">
              <FileUp size={18} />
              <h3 className="text-sm font-bold text-slate-800">
                Documentation
              </h3>
            </div>

            <div className="group relative border-2 border-dashed  rounded-2xl p-8 text-center border-indigo-400 hover:border-green-400 hover:bg-indigo-50/30 transition-all cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                multiple
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="space-y-2">
                <div className="mx-auto w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileUp size={20} />
                </div>
                <p className="text-xs font-bold text-slate-600">
                  Click or drag to upload
                </p>
                <p className="text-[10px] text-slate-400 uppercase font-medium">
                  Max 5MB each
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="relative group flex flex-col gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl transition-all hover:bg-white hover:shadow-md hover:shadow-indigo-100/40"
                >
                  <button
                    onClick={() => removeFile(idx)}
                    className="absolute -top-2 -right-2 h-6 w-6 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:shadow-sm transition-all shadow-sm opacity-0 group-hover:opacity-100 z-10"
                  >
                    <X size={14} />
                  </button>

                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center text-indigo-500 border border-slate-100">
                      <FileText size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold text-slate-700 truncate">
                        {file.name}
                      </p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">
                        {(file.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <select
                      value={documentTypes[idx]}
                      onChange={(e) => {
                        const updated = [...documentTypes];
                        updated[idx] = e.target.value;
                        setDocumentTypes(updated);
                      }}
                      className="text-[10px] font-bold bg-white border border-slate-200 rounded-lg p-2 text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                    >
                      {documentTypeOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt.replace("_", " ")}
                        </option>
                      ))}
                    </select>

                    {documentTypes[idx] === "OTHER" && (
                      <input
                        type="text"
                        placeholder="Specify document name..."
                        value={customNames[idx]}
                        className="text-[10px] font-bold bg-white border border-indigo-300 rounded-lg p-2 text-indigo-600 outline-none placeholder:text-slate-300 focus:border-indigo-400 transition-all"
                        onChange={(e) => updateCustomName(idx, e.target.value)}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-4 text-indigo-600">
              <ClipboardList size={20} />
              <h5 className="font-semibold text-slate-800">Dispatch Remarks</h5>
            </div>
            <TextArea
              defaultText={undefined}
              textareaLabel="Internal / Site Message"
              onChange={(val) => setRemarks(val)}
              placeHolderText="Add any critical notes for the site team here..."
              isRequired={false}
              fieldId="rejection_message_field"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
