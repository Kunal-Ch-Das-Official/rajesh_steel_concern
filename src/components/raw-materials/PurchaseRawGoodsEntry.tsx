/* eslint-disable @typescript-eslint/no-explicit-any */
import React, {
  type Dispatch,
  type SetStateAction,
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";
import { Modal } from "../../utils/ui/modals";
import {
  LuPlus,
  LuTrash2,
  LuSend,
  LuBox,
  LuDollarSign,
  LuCalendarDays,
  LuLayers,
} from "react-icons/lu";
import { toast } from "react-toastify";
import { LucideLoader2, LucidePlusCircle } from "lucide-react";
import DatePickerInput from "../../utils/ui/form-utils/inputs/DatePickerInput";

interface RawMaterialItem {
  quantity: number;
  totalCost: number;
  materialId: string;
  purchaseDate: Date | null;
}

interface TypePurchaseRawGoodsEntryProps {
  isOpen: boolean;
  closeModal: Dispatch<SetStateAction<boolean>>;
  rawMaterial: RawMaterialItem[];
  setRawMaterials: Dispatch<SetStateAction<RawMaterialItem[]>>;
}

const PurchaseRawGoodsEntry: React.FC<TypePurchaseRawGoodsEntryProps> = ({
  isOpen,
  closeModal,
  rawMaterial,
  setRawMaterials,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addMaterialRow = useCallback(() => {
    setRawMaterials((prev) => [
      ...prev,
      { quantity: 0, totalCost: 0, materialId: "", purchaseDate: null },
    ]);
  }, [setRawMaterials]);

  // Ensure there is at least one row when modal opens
  useEffect(() => {
    if (isOpen && rawMaterial.length === 0) {
      addMaterialRow();
    }
  }, [isOpen, rawMaterial.length, addMaterialRow]);

  const totalValue = useMemo(
    () =>
      rawMaterial.reduce(
        (acc, curr) => acc + (Number(curr.totalCost) || 0),
        0,
      ),
    [rawMaterial],
  );

  const removeMaterialRow = (index: number) => {
    if (rawMaterial.length > 1) {
      setRawMaterials(rawMaterial.filter((_, i) => i !== index));
    } else {
      toast.warning("At least one material is required.");
    }
  };

  const handleInputChange = (
    index: number,
    field: keyof RawMaterialItem,
    value: any,
  ) => {
    const updatedMaterials = [...rawMaterial];
    updatedMaterials[index] = { ...updatedMaterials[index], [field]: value };
    setRawMaterials(updatedMaterials);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic Validation
    const isValid = rawMaterial.every((m) => m.materialId && m.quantity > 0);
    if (!isValid) {
      closeModal(false);
      toast.error("Please fill in all Material IDs and Quantities");
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800)); // UX delay
      closeModal(false);
    } catch (error: unknown) {
      console.log("handle input change error:", error);
      toast.error("Failed to save records.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => closeModal(false)}
      className="max-w-3xl h-[85vh]"
      noNeedCrossBtn={true}
    >
      <div className="flex flex-col h-full bg-white rounded-[2.5rem] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-slate-950 px-8 py-7 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-blue-400">
              <LuBox size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Raw Material Entry
              </h2>
              <p className="text-slate-400 text-xs font-medium">
                Log incoming batch inventory
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addMaterialRow}
            className="flex items-center gap-2 bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-600 px-5 py-2.5 rounded-xl transition-all font-bold text-xs shadow-lg cursor-pointer"
          >
            <LuPlus size={16} /> New Row
          </button>
        </div>

        {/* Summary Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-8 py-3 flex gap-6 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <span className="flex items-center gap-1.5">
            <LuLayers className="text-blue-600" /> Items:{" "}
            {rawMaterial.filter((m) => m.materialId).length}
          </span>
          <span className="flex items-center gap-1.5">
            <LuDollarSign className="text-green-600" /> Total Value: $
            {totalValue.toLocaleString()}
          </span>
        </div>

        {/* Scrollable Area */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-8 bg-slate-50/30"
        >
          <div className="space-y-6">
            {rawMaterial.map((item, index) => (
              <div
                key={index}
                className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all"
              >
                {rawMaterial.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMaterialRow(index)}
                    className="absolute -top-2 -right-2 p-2 bg-white border border-red-100 text-red-500 hover:bg-red-500 hover:text-white rounded-full shadow-lg transition-all cursor-pointer z-10"
                  >
                    <LuTrash2 size={14} />
                  </button>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  <div className="md:col-span-12">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2 ml-1">
                      <LuCalendarDays size={14} /> Purchase Date{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <DatePickerInput
                      inputLabel=""
                      fieldId={`date-${index}`}
                      value={item.purchaseDate}
                      onChange={(date) =>
                        handleInputChange(index, "purchaseDate", date)
                      }
                    />
                  </div>

                  <div className="md:col-span-8 flex gap-4">
                    <div className="flex-1">
                      <label className="text-xs font-bold text-slate-500 mb-2 block ml-1">
                        Material ID (SKU){" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Search or enter ID"
                          value={item.materialId}
                          onChange={(e) =>
                            handleInputChange(
                              index,
                              "materialId",
                              e.target.value,
                            )
                          }
                          className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium"
                        />
                        <button
                          type="button"
                          className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all cursor-pointer"
                        >
                          <LucidePlusCircle size={20} />
                        </button>
                      </div>
                    </div>
                    <div className="w-28">
                      <label className="text-xs font-bold text-slate-500 mb-2 block ml-1">
                        Quantity <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="0.00"
                        value={item.quantity || ""}
                        onChange={(e) =>
                          handleInputChange(
                            index,
                            "quantity",
                            parseInt(e.target.value),
                          )
                        }
                        className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-slate-100 md:pl-6">
                    <label className="text-xs font-bold text-slate-500 mb-2 block ml-1">
                      Total Cost (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="0.00"
                      value={item.totalCost || ""}
                      onChange={(e) =>
                        handleInputChange(
                          index,
                          "totalCost",
                          parseFloat(e.target.value),
                        )
                      }
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </form>

        {/* Footer */}
        <div className="px-8 py-6 bg-white border-t border-slate-100 flex justify-between items-center shrink-0">
          <button
            type="button"
            onClick={() => closeModal(false)}
            className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
          >
            Discard Changes
          </button>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-3 bg-slate-950 hover:bg-blue-600 text-white px-10 py-3.5 rounded-2xl font-bold transition-all shadow-xl active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <LucideLoader2 className="animate-spin" size={18} />
            ) : (
              <LuSend size={18} />
            )}
            {isSubmitting ? "Saving..." : "Keep Records"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PurchaseRawGoodsEntry;
