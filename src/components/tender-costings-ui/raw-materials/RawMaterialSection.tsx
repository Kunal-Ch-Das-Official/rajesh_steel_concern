import React, { useState, type Dispatch, type SetStateAction } from "react";
import { BsTrash } from "react-icons/bs";
import { FaDrumSteelpan, FaPenAlt } from "react-icons/fa";
import { FaIndianRupeeSign } from "react-icons/fa6";
import { IoMdAdd } from "react-icons/io";
import AddRawMaterialForm from "./AddRawMaterialForm";
import type { TypeAddRawMaterialData } from "../../../types/component-types/TypeComponentProps";

interface TypeRawMaterialSectionProps {
  rawMaterialsArray: TypeAddRawMaterialData[];
  setRawMaterialsArray: Dispatch<SetStateAction<TypeAddRawMaterialData[]>>;
}

const initialRawMaterial: TypeAddRawMaterialData = {
  itemName: "",
  ratePerKg: "",
  weightPerPcs: "",
  inwardCarriageCharge: 0,
};

const RawMaterialSection: React.FC<TypeRawMaterialSectionProps> = ({
  rawMaterialsArray,
  setRawMaterialsArray,
}) => {
  const [isRawMaterialModalOpen, setIsRawMaterialModalOpen] =
    useState<boolean>(false);

  const [rawMaterialData, setRawMaterialData] =
    useState<TypeAddRawMaterialData>(initialRawMaterial);

  const [editIndex, setEditIndex] = useState<number | null>(null);

  // Helper to truncate to 2 decimals without rounding
  const formatValue = (value: number): string => {
    // Multiplies by 100, chops off decimals, divides by 100
    return (Math.trunc(value * 100) / 100).toFixed(2);
  };

  /* //!================= Add / Update ================= */
  const handleAddRawMaterials = () => {
    const { itemName, ratePerKg, weightPerPcs, inwardCarriageCharge } =
      rawMaterialData;

    if (!itemName || ratePerKg === "" || weightPerPcs === "") {
      alert("Please fill in Name, Rate, and Weight");
      return;
    }

    setRawMaterialsArray((prev) => {
      const updatedItem: TypeAddRawMaterialData = {
        itemName: itemName.trim(),
        ratePerKg: String(ratePerKg),
        weightPerPcs: String(weightPerPcs),
        inwardCarriageCharge: Number(inwardCarriageCharge) || 0,
      };

      if (editIndex !== null) {
        return prev.map((item, i) => (i === editIndex ? updatedItem : item));
      }
      return [...prev, updatedItem];
    });

    setRawMaterialData(initialRawMaterial);
    setEditIndex(null);
    setIsRawMaterialModalOpen(false);
  };

  /*//! ================= Delete ================= */
  const handleDelete = (index: number) => {
    setRawMaterialsArray((prev) => prev.filter((_, i) => i !== index));
  };

  /*//! ================= Edit ================= */
  const handleEdit = (index: number) => {
    setRawMaterialData(rawMaterialsArray[index]);
    setEditIndex(index);
    setIsRawMaterialModalOpen(true);
  };

  return (
    <>
      <AddRawMaterialForm
        rawMaterialData={rawMaterialData}
        setRawMaterialData={setRawMaterialData}
        handleAddRawMaterials={handleAddRawMaterials}
        isRawMaterialModalOpen={isRawMaterialModalOpen}
        setIsRawMaterialModalOpen={setIsRawMaterialModalOpen}
      />

      <section className="relative rounded-3xl border border-slate-200 bg-white/70 backdrop-blur shadow-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-11 w-11 flex items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-blue-700 shadow-md">
              <FaDrumSteelpan className="text-white text-xl" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-slate-800">
                Raw Material Cost
              </h2>
              <p className="text-xs text-slate-500">
                Cost breakdown per material
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsRawMaterialModalOpen(true);
              setRawMaterialData(initialRawMaterial);
              setEditIndex(null);
            }}
            type="button"
            className="inline-flex items-center gap-2 rounded-2xl bg-linear-to-br from-green-600 to-green-700 w-[140px] h-[35px] justify-center text-sm font-semibold text-white shadow-md hover:shadow-lg active:scale-95 transition cursor-pointer"
          >
            <IoMdAdd className="text-lg" />
            Add Item
          </button>
        </div>

        {rawMaterialsArray.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            No raw materials added yet.
          </p>
        ) : (
          rawMaterialsArray.map((item, index) => {
            // Precise Math Calculation
            const rate = Number(item.ratePerKg) || 0;
            const weight = Number(item.weightPerPcs) || 0;
            const carriage = Number(item.inwardCarriageCharge) || 0;

            // Formula: (Rate + Carriage) * Weight
            const totalAmount = (rate + carriage) * weight;

            return (
              <div
                key={index}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-white to-slate-50 p-5 shadow-sm hover:shadow-xl transition"
              >
                <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition" />

                <div className="flex justify-between items-start">
                  <h3 className="text-base font-semibold text-slate-800">
                    {item.itemName}
                  </h3>

                  <div className="flex gap-1.5 opacity-70 group-hover:opacity-100 transition">
                    <button
                      type="button"
                      onClick={() => handleEdit(index)}
                      className="rounded-xl p-2 text-green-700 hover:bg-green-100 hover:scale-110 transition cursor-pointer"
                      title="Edit this?"
                    >
                      <FaPenAlt />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(index)}
                      className="rounded-xl p-2 text-rose-700 hover:bg-rose-100 hover:scale-110 transition cursor-pointer"
                      title="Remove this?"
                    >
                      <BsTrash />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-slate-100/70 px-4 py-2">
                    <p className="text-xs text-slate-500">Rate</p>
                    <p className="font-semibold text-slate-800">
                      ₹ {formatValue(rate)} / Kg
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-100/70 px-4 py-2">
                    <p className="text-xs text-slate-500">Weight</p>
                    <p className="font-semibold text-slate-800">
                      {formatValue(weight)} / Kg
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-100/70 px-4 py-2">
                    <p className="text-xs text-slate-500">Inward Carriage</p>
                    <p className="font-semibold text-slate-800">
                      ₹ {formatValue(carriage)} / Kg
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end gap-1 text-2xl font-bold text-blue-700">
                  <FaIndianRupeeSign className="text-xl" />
                  <span>{formatValue(totalAmount)}</span>
                </div>
              </div>
            );
          })
        )}
      </section>
    </>
  );
};

export default RawMaterialSection;
