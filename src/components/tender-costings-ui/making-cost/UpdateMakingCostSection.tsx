import React, { useState, type Dispatch, type SetStateAction } from "react";
import { FaScrewdriverWrench } from "react-icons/fa6";
import type { TypeMakingCharge } from "../../../types/component-types/TypeComponentProps";
import { IoMdAdd } from "react-icons/io";
import { FaPenAlt } from "react-icons/fa";
import { BsTrash } from "react-icons/bs";
import AddMakingCostForm from "./AddMakingCostForm";

interface MakingCostSectionProps {
  allMakingChargesArray: TypeMakingCharge[];
  setAllMakingChargesArray: Dispatch<SetStateAction<TypeMakingCharge[]>>;
}

const initialMakingCostProps: TypeMakingCharge = {
  cause: "",
  rate: "",
};

const UpdateMakingCostSection: React.FC<MakingCostSectionProps> = ({
  allMakingChargesArray,
  setAllMakingChargesArray,
}) => {
  const [isMakingCostModalOpen, setIsMakingCostModalOpen] =
    useState<boolean>(false);

  const [makingCostData, setMakingCostData] = useState<TypeMakingCharge>(
    initialMakingCostProps,
  );

  const [editIndex, setEditIndex] = useState<number | null>(null);

  const handleAddMakingCost = () => {
    if (!makingCostData.cause || !makingCostData.rate) {
      return;
    }

    setAllMakingChargesArray((prev) => {
      // 🔁 EDIT MODE
      if (editIndex !== null) {
        return prev.map((item, i) => (i === editIndex ? makingCostData : item));
      }

      // ➕ ADD MODE
      return [...prev, makingCostData];
    });

    // reset
    setMakingCostData(initialMakingCostProps);
    setEditIndex(null);
    setIsMakingCostModalOpen(false);
  };

  /*//! ================= Delete ================= */
  const handleDelete = (index: number) => {
    setAllMakingChargesArray((prev) => prev.filter((_, i) => i !== index));
  };

  /*//! ================= Edit ================= */
  const handleEdit = (index: number) => {
    setMakingCostData(allMakingChargesArray[index]);
    setEditIndex(index);
    setIsMakingCostModalOpen(true);
  };

  return (
    <>
      <AddMakingCostForm
        makingCostData={makingCostData}
        setMakingCostData={setMakingCostData}
        handleAddMakingCost={handleAddMakingCost}
        isMakingCostModalOpen={isMakingCostModalOpen}
        setIsMakingCostModalOpen={setIsMakingCostModalOpen}
      />

      <section className="relative rounded-3xl border border-slate-200 bg-white/70 backdrop-blur shadow-lg p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-11 w-11 flex items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-blue-700 shadow-md">
              <FaScrewdriverWrench className="text-white text-xl" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-slate-800">
                Making & Machining Cost
              </h2>
              <p className="text-xs text-slate-500">
                Cost breakdown per material
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsMakingCostModalOpen(true);
              setMakingCostData({
                cause: "",
                rate: "",
              });
              setEditIndex(null);
            }}
            type="button"
            className="inline-flex items-center gap-2 rounded-2xl bg-linear-to-br from-green-600 to-green-700 w-[140px] h-[35px] justify-center text-sm font-semibold text-white shadow-md hover:shadow-lg active:scale-95 transition cursor-pointer"
          >
            <IoMdAdd className="text-lg" />
            Add Cost
          </button>
        </div>

        {/* ================= Items ================= */}
        {allMakingChargesArray.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            No making cost added yet.
          </p>
        ) : (
          allMakingChargesArray.map((item, index) => {
            return (
              <div
                key={index}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-white to-slate-50 p-5 shadow-sm hover:shadow-xl transition"
              >
                {/* Glow */}
                <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition" />

                {/* Title + Actions */}
                <div className="flex justify-between items-start">
                  <h3 className="text-base font-semibold text-slate-800">
                    {item.cause}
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
                      ₹ {Number(item.rate).toFixed(2)}
                    </p>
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

export default UpdateMakingCostSection;
