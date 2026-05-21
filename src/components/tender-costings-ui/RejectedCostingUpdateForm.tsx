import type { Dispatch, SetStateAction } from "react";
import PercentageFieldsUploader from "./PercentageFieldsUploader";

import type {
  TypeAddRawMaterialData,
  TypeFreightCharge,
  TypeMakingCharge,
} from "../../types/component-types/TypeComponentProps";
import { BsPlusLg } from "react-icons/bs";
import UpdateFreightChargesSection from "./outward-freight-charges/UpdateFreightChargesSection";
import UpdateRawMaterialSection from "./raw-materials/UpdateRawMaterialSection";
import UpdateMakingCostSection from "./making-cost/UpdateMakingCostSection";

interface TypeTenderCostingForm {
  gstCharges: number;
  setGstCharges: Dispatch<SetStateAction<number>>;
  salesPromotion: number;
  setSalesPromotion: Dispatch<SetStateAction<number>>;
  profitMargin: number;
  setProfitMargin: Dispatch<SetStateAction<number>>;
  rawMaterialsArray: TypeAddRawMaterialData[];
  setRawMaterialsArray: Dispatch<SetStateAction<TypeAddRawMaterialData[]>>;
  allMakingChargesArray: TypeMakingCharge[];
  setAllMakingChargesArray: Dispatch<SetStateAction<TypeMakingCharge[]>>;
  freightChargeArray: TypeFreightCharge[];
  setFreightChargeArray: Dispatch<SetStateAction<TypeFreightCharge[]>>;
  handleGenerateCostings: (
    event: React.FormEvent<HTMLFormElement>
  ) => Promise<void>;
}

/* =====================================================
    Main Component
===================================================== */
const RejectedCostingUpdateForm: React.FC<TypeTenderCostingForm> = ({
  gstCharges,
  setGstCharges,
  salesPromotion,
  setSalesPromotion,
  profitMargin,
  setProfitMargin,
  rawMaterialsArray,
  setRawMaterialsArray,
  allMakingChargesArray,
  setAllMakingChargesArray,
  freightChargeArray,
  setFreightChargeArray,
  handleGenerateCostings,
}) => {
  return (
    <main className="relative min-h-screen bg-linear-to-br from-slate-50 via-white to-blue-50 px-6 py-10">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* ================= Header ================= */}
        <header className="relative overflow-hidden rounded-2xl bg-white/70 backdrop-blur border border-slate-200 shadow-lg p-6">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-blue-300/30 blur-3xl rounded-full" />
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
            Tender Costing Amendment Sheet
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage costing, margins & raw material expenses
          </p>
        </header>

        {/* //! ================= Raw Material Section ================= */}

        <form onSubmit={handleGenerateCostings} className="space-y-4">
          <UpdateRawMaterialSection
            rawMaterialsArray={rawMaterialsArray}
            setRawMaterialsArray={setRawMaterialsArray}
          />

          <UpdateMakingCostSection
            allMakingChargesArray={allMakingChargesArray}
            setAllMakingChargesArray={setAllMakingChargesArray}
          />
          {/* ================= Percentage Fields ================= */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6">
            <PercentageFieldsUploader
              gstCharges={gstCharges}
              setGstCharges={setGstCharges}
              salesPromotion={salesPromotion}
              setSalesPromotion={setSalesPromotion}
              profitMargin={profitMargin}
              setProfitMargin={setProfitMargin}
            />
          </section>

          <UpdateFreightChargesSection
            freightChargeArray={freightChargeArray}
            setFreightChargeArray={setFreightChargeArray}
          />

          <button
            type="submit"
            className="font-semibold group w-full py-5 bg-slate-900
             hover:bg-green-700 text-white rounded-4xl text-xl shadow-2xl
              shadow-indigo-200 transition-all flex items-center justify-center gap-3 
              active:scale-95 cursor-pointer"
          >
            {" "}
            Update Rejected Costing{" "}
            <BsPlusLg className="group-hover:rotate-90 transition-transform" />{" "}
          </button>
        </form>
      </div>
    </main>
  );
};

export default RejectedCostingUpdateForm;
