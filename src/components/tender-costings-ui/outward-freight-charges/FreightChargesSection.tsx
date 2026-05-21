import React, {
  useState,
  useEffect,
  type Dispatch,
  type SetStateAction,
} from "react";
import { IoMdAdd } from "react-icons/io";
import { TbTruckDelivery } from "react-icons/tb";
import { BsTrash } from "react-icons/bs";

import type { TypeFreightCharge } from "../../../types/component-types/TypeComponentProps";
import AddFreightChargesForm from "./AddFreightChargesForm";

interface TypeFreightChargesSecProps {
  consigneeDetails: {
    id: string;
    quantity: string;
    state: string;
    location: string;
    rate: string | null;
    quantityType: "SET" | "NOS"; // 🔹 Master types
  }[];
  freightChargeArray: TypeFreightCharge[];
  setFreightChargeArray: Dispatch<SetStateAction<TypeFreightCharge[]>>;
}

const initialFreightChargeData: TypeFreightCharge = {
  consignee: "",
  rate: "",
  totalQty: "",
  quantityType: "NOS", // Defaulting to one of the allowed types
};

const FreightChargesSection: React.FC<TypeFreightChargesSecProps> = ({
  consigneeDetails,
  freightChargeArray,
  setFreightChargeArray,
}) => {
  const [isFreightChargesModalOpen, setIsFreightChargesModalOpen] =
    useState(false);
  const [freightChargesData, setFreightChargesData] =
    useState<TypeFreightCharge>(initialFreightChargeData);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  /* =====================================================
      🔄 Sync: Ensures freightChargeArray follows master types
     ===================================================== */
  useEffect(() => {
    setFreightChargeArray((prev) => {
      const prevMap = new Map(prev.map((f) => [f.consignee, f]));

      return consigneeDetails.map((c) => {
        const consigneeName = `${c.location} ${c.state}`;
        const existing = prevMap.get(consigneeName);

        // ✅ We always take the quantityType from consigneeDetails (the source of truth)
        return {
          consignee: consigneeName,
          rate: existing?.rate || "",
          totalQty: existing?.totalQty || "",
          quantityType: c.quantityType,
        };
      });
    });
  }, [consigneeDetails, setFreightChargeArray]);

  const handleAddFreightCharges = () => {
    if (
      !freightChargesData.consignee ||
      !freightChargesData.rate ||
      !freightChargesData.totalQty
    )
      return;

    setFreightChargeArray((prev) =>
      editIndex !== null
        ? prev.map((item, i) => (i === editIndex ? freightChargesData : item))
        : [...prev, freightChargesData],
    );

    setFreightChargesData(initialFreightChargeData);
    setEditIndex(null);
    setIsFreightChargesModalOpen(false);
  };

  const handleDelete = (index: number) => {
    setFreightChargeArray((prev) => prev.filter((_, i) => i !== index));
  };

  const handleEdit = (index: number) => {
    const itemToEdit = freightChargeArray[index];
    const matchingConsignee = consigneeDetails.find(
      (c) => `${c.location} ${c.state}` === itemToEdit.consignee,
    );

    setFreightChargesData({
      ...itemToEdit,
      totalQty: itemToEdit.totalQty || matchingConsignee?.quantity || "",
      quantityType: matchingConsignee?.quantityType || "NOS", // Force match
    });

    setEditIndex(index);
    setIsFreightChargesModalOpen(true);
  };

  // Helper for consistent naming
  const formatUnit = (unit: string) => {
    if (unit === "SET") return "Sets";
    if (unit === "NOS") return "Nos";
    return unit;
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
                Consignee-wise freight costings
              </p>
            </div>
          </div>
        </div>

        {freightChargeArray.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            No freight charges added yet.
          </p>
        ) : (
          freightChargeArray.map((item, index) => {
            // Find master detail to ensure UI displays correct required info
            const masterDetail = consigneeDetails.find(
              (c) => `${c.location} ${c.state}` === item.consignee,
            );

            return (
              <div
                key={item.consignee}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex justify-between">
                  <h3 className="font-semibold text-slate-800">
                    {item.consignee}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(index)}
                      className="p-2 text-white inline-flex items-center gap-2 bg-green-500 rounded-xl cursor-pointer text-xs font-bold"
                    >
                      Freight <IoMdAdd className="text-lg" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(index)}
                      className="p-2 text-rose-700 hover:bg-rose-100 rounded-xl cursor-pointer"
                    >
                      <BsTrash />
                    </button>
                  </div>
                </div>

                {/* Master Required Qty */}
                <div className="mt-3 text-sm text-slate-600">
                  <span className="font-medium">Required Quantity: </span>
                  {masterDetail?.quantity || "0"} /{" "}
                  {formatUnit(masterDetail?.quantityType || "")}
                </div>

                {/* User Input Section */}
                {(item.rate || item.totalQty) && (
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    {item.rate && (
                      <div className="rounded-xl bg-slate-100 px-4 py-2">
                        <p className="text-xs text-slate-500">Rate</p>
                        <p className="font-semibold text-slate-800">
                          ₹ {item.rate}
                        </p>
                      </div>
                    )}

                    {item.totalQty && (
                      <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-2">
                        <p className="text-xs text-blue-600 font-medium">
                          Charge Quantity
                        </p>
                        <p className="font-semibold text-slate-800">
                          {item.totalQty} {formatUnit(item.quantityType)}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </>
  );
};

export default FreightChargesSection;
