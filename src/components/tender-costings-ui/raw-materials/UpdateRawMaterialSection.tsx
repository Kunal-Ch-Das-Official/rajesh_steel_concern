import React, { useState, type Dispatch, type SetStateAction } from "react";
import { BsTrash } from "react-icons/bs";
import { FaDrumSteelpan, FaPenAlt } from "react-icons/fa";
import { FaIndianRupeeSign } from "react-icons/fa6";
import { IoMdAdd } from "react-icons/io";
import type { TypeAddRawMaterialData } from "../../../types/component-types/TypeComponentProps";
import UpdateRawMaterialForm from "./UpdateRawMaterialForm";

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

const UpdateRawMaterialSection: React.FC<TypeRawMaterialSectionProps> = ({
  rawMaterialsArray,
  setRawMaterialsArray,
}) => {
  const [isRawMaterialModalOpen, setIsRawMaterialModalOpen] =
    useState<boolean>(false);

  const [rawMaterialData, setRawMaterialData] =
    useState<TypeAddRawMaterialData>(initialRawMaterial);

  const [editIndex, setEditIndex] = useState<number | null>(null);

  /* ================= Add / Update ================= */
  const handleAddRawMaterials = () => {
    // 1. Destructure for clarity
    const { itemName, ratePerKg, weightPerPcs, inwardCarriageCharge } =
      rawMaterialData;

    // 2. Strict Validation (Ensure even 0 is accepted if valid, but not empty strings)
    if (!itemName || ratePerKg === "" || weightPerPcs === "") {
      alert("Please fill in Item Name, Rate, and Weight.");
      return;
    }

    setRawMaterialsArray((prev) => {
      // Create a clean object to save, ensuring numeric types where necessary
      const cleanedItem: TypeAddRawMaterialData = {
        itemName: itemName.trim(),
        ratePerKg: String(ratePerKg),
        weightPerPcs: String(weightPerPcs),
        // Ensure this is saved as a number
        inwardCarriageCharge: Number(inwardCarriageCharge) || 0,
      };

      if (editIndex !== null) {
        // EDIT MODE
        return prev.map((item, i) => (i === editIndex ? cleanedItem : item));
      }
      // ADD MODE
      return [...prev, cleanedItem];
    });

    // 3. Reset State
    setRawMaterialData(initialRawMaterial);
    setEditIndex(null);
    setIsRawMaterialModalOpen(false);
  };

  /* ================= Delete ================= */
  const handleDelete = (index: number) => {
    setRawMaterialsArray((prev) => prev.filter((_, i) => i !== index));
  };

  /* ================= Edit ================= */
  const handleEdit = (index: number) => {
    // clone object to avoid reference mutation
    setRawMaterialData({ ...rawMaterialsArray[index] });
    setEditIndex(index);
    setIsRawMaterialModalOpen(true);
  };

  return (
    <>
      {/* ================= Modal ================= */}
      <UpdateRawMaterialForm
        rawMaterialData={rawMaterialData}
        setRawMaterialData={setRawMaterialData}
        handleAddRawMaterials={handleAddRawMaterials}
        isRawMaterialModalOpen={isRawMaterialModalOpen}
        setIsRawMaterialModalOpen={setIsRawMaterialModalOpen}
      />

      {/* ================= Section ================= */}
      <section className="relative rounded-3xl border border-slate-200 bg-white/70 backdrop-blur shadow-lg p-6 space-y-6">
        {/* Header */}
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
            className="inline-flex items-center gap-2 rounded-2xl bg-linear-to-br from-green-600 to-green-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg active:scale-95 transition cursor-pointer"
          >
            <IoMdAdd className="text-lg" />
            Add Item
          </button>
        </div>

        {/* ================= Items ================= */}
        {rawMaterialsArray.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            No raw materials added yet.
          </p>
        ) : (
          rawMaterialsArray.map((item, index) => {
            // Ensure we are working with numbers to avoid "NaN" or string concatenation issues
            const rate = parseFloat(String(item.ratePerKg)) || 0;
            const weight = parseFloat(String(item.weightPerPcs)) || 0;
            const total = (rate * weight).toFixed(2);

            return (
              <div key={`${item.itemName}-${index}`}>
                {/* ... rest of your JSX ... */}
                <div
                  key={index}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-white to-slate-50 p-5 shadow-sm hover:shadow-xl transition"
                >
                  {/* Glow */}
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition" />

                  {/* Title + Actions */}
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

                  {/* Details */}
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div className="rounded-xl bg-slate-100/70 px-4 py-2">
                      <p className="text-xs text-slate-500">Rate</p>
                      <p className="font-semibold text-slate-800">
                        ₹ {item.ratePerKg} / Kg's
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-100/70 px-4 py-2">
                      <p className="text-xs text-slate-500">Weight</p>
                      <p className="font-semibold text-slate-800">
                        {item.weightPerPcs} / Kg's
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-100/70 px-4 py-2">
                      <p className="text-xs text-slate-500">
                        Inward Carriage Cost
                      </p>
                      <p className="font-semibold text-slate-800">
                        ₹ {Number(item.inwardCarriageCharge).toFixed(2)} / Kg's
                      </p>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="mt-5 flex items-center justify-end gap-1 text-2xl font-bold text-blue-700">
                    <FaIndianRupeeSign />
                    <span>{Number(total).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>
    </>
  );
};

export default UpdateRawMaterialSection;
