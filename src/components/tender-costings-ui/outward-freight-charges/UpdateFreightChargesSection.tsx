import React, { useState, type Dispatch, type SetStateAction } from "react";
import { TbTruckDelivery } from "react-icons/tb";
import { FaPenAlt } from "react-icons/fa";
import { BsTrash } from "react-icons/bs";

import type { TypeFreightCharge } from "../../../types/component-types/TypeComponentProps";
import AddFreightChargesForm from "./AddFreightChargesForm";

interface TypeUpdateFreightChargesSectionProps {
  freightChargeArray: TypeFreightCharge[];
  setFreightChargeArray: Dispatch<SetStateAction<TypeFreightCharge[]>>;
}

/* ================= Initial ================= */

const initialFreightChargeData: TypeFreightCharge = {
  consignee: "",
  rate: "",
  totalQty: "",
  quantityType: "PCS",
};

/* ================= Component ================= */

const UpdateFreightChargesSection: React.FC<
  TypeUpdateFreightChargesSectionProps
> = ({ freightChargeArray, setFreightChargeArray }) => {
  const [isFreightChargesModalOpen, setIsFreightChargesModalOpen] =
    useState(false);
  const [freightChargesData, setFreightChargesData] =
    useState<TypeFreightCharge>(initialFreightChargeData);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  /* =====================================================
      ➕ Add / ✏️ Edit Logic
     ===================================================== */
  const handleAddFreightCharges = () => {
    // Basic Validation
    if (
      !freightChargesData.consignee.trim() ||
      !freightChargesData.rate ||
      !freightChargesData.totalQty
    ) {
      return;
    }

    setFreightChargeArray((prev) =>
      editIndex !== null
        ? prev.map((item, i) => (i === editIndex ? freightChargesData : item))
        : [...prev, freightChargesData],
    );

    // Reset state and close modal
    setFreightChargesData(initialFreightChargeData);
    setEditIndex(null);
    setIsFreightChargesModalOpen(false);
  };

  /* =====================================================
      ❌ Delete Action
     ===================================================== */
  const handleDelete = (index: number) => {
    setFreightChargeArray((prev) => prev.filter((_, i) => i !== index));
  };

  /* =====================================================
      ✏️ Edit Action
     ===================================================== */
  const handleEdit = (index: number) => {
    setFreightChargesData({ ...freightChargeArray[index] });
    setEditIndex(index);
    setIsFreightChargesModalOpen(true);
  };

  return (
    <>
      <AddFreightChargesForm
        freightCostData={freightChargesData}
        setFreightCostData={setFreightChargesData}
        handleAddFreightCharge={handleAddFreightCharges}
        isFreightCostModalOpen={isFreightChargesModalOpen}
        setIsFreightCostModalOpen={setIsFreightChargesModalOpen}
      />

      <section className="relative rounded-3xl border border-slate-200 bg-white/70 backdrop-blur shadow-lg p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-11 w-11 flex items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-blue-700 shadow-md">
              <TbTruckDelivery className="text-white text-2xl" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-slate-800">
                Outward Freight Costings
              </h2>
              <p className="text-xs text-slate-500">
                Manage destination-wise shipping rates
              </p>
            </div>
          </div>
        </div>

        {/* Items List */}
        <div className="space-y-4">
          {freightChargeArray.length === 0 ? (
            <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-2xl">
              <p className="text-sm text-slate-400 italic">
                No freight charges added yet. Click "Add Charges" to begin.
              </p>
            </div>
          ) : (
            freightChargeArray.map((item, index) => (
              <div
                key={`${item.consignee}-${index}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-200 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {item.consignee}
                    </h3>
                  </div>

                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(index)}
                      className="p-2 text-slate-400 hover:text-green-600
                       hover:bg-green-50 rounded-xl transition-colors cursor-pointer"
                      title="Edit Entry"
                    >
                      <FaPenAlt size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(index)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 
                      rounded-xl transition-colors cursor-pointer"
                      title="Delete Entry"
                    >
                      <BsTrash size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-slate-50 px-4 py-2 border border-slate-100">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      Rate
                    </p>
                    <p className="font-bold text-slate-800 text-base">
                      ₹ {Number(item.rate)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 px-4 py-2 border border-slate-100">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      Charge Quantity
                    </p>
                    <p className="font-bold text-slate-800 text-base">
                      {item.totalQty}{" "}
                      <span className="text-xs font-medium text-slate-500">
                        {item.quantityType}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
};

export default UpdateFreightChargesSection;
