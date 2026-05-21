import { useEffect, type Dispatch, type SetStateAction } from "react";
import type { TypeConsignee } from "../../types/api-response/TypeApiResponse";
import PercentageFieldsUploader from "./PercentageFieldsUploader";
import RawMaterialSection from "./raw-materials/RawMaterialSection";
import type {
  TypeAddRawMaterialData,
  TypeFreightCharge,
  TypeMakingCharge,
} from "../../types/component-types/TypeComponentProps";
import MakingCostSection from "./making-cost/MakingCostSection";
import FreightChargesSection from "./outward-freight-charges/FreightChargesSection";
import { BsPlusLg } from "react-icons/bs";
import RawCostingSuggetion, {
  type TypeRawCostingLedger,
} from "../../utils/ledger-input/RawCostingSuggetion";

interface TypeTenderCostingForm {
  consigneeDetails: TypeConsignee[];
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
  setLedgerData: Dispatch<SetStateAction<TypeRawCostingLedger | null>>;
  ledgerData: TypeRawCostingLedger | null;
  handleGenerateCostings: (
    event: React.FormEvent<HTMLFormElement>,
  ) => Promise<void>;
  isSubmitting: boolean;
  isUnselected: boolean;
  setIsUnselected: Dispatch<SetStateAction<boolean>>;
}

const TenderCostingForm: React.FC<TypeTenderCostingForm> = ({
  consigneeDetails,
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
  setLedgerData,
  ledgerData,
  isSubmitting,
  isUnselected,
  setIsUnselected,
}) => {
  /**
   * Apply ledger data into form state
   * This runs only when user selects a ledger
   */
  useEffect(() => {
    if (!ledgerData) return;

    setGstCharges(Number(ledgerData.gstCharges ?? 0));
    setSalesPromotion(Number(ledgerData.salesPromotion ?? 0));
    setProfitMargin(Number(ledgerData.profitMargin ?? 0));

    if (ledgerData.requiredRawItems) {
      const data = ledgerData.requiredRawItems.map((item) => {
        return {
          id: item.id,
          itemName: item.itemName,
          ratePerKg: item.ratePerKg,
          weightPerPcs: item.weightPerPcs,
          inwardCarriageCharge: Number(item.inwardCarriageCost),
        };
      });

      setRawMaterialsArray(data);
    }

    if (ledgerData.makingCharges) {
      setAllMakingChargesArray(ledgerData.makingCharges);
    }
  }, [ledgerData]);

  useEffect(() => {
    if (isUnselected === true) {
      setGstCharges(0);
      setSalesPromotion(0);
      setProfitMargin(0);
      setRawMaterialsArray([]);
      setAllMakingChargesArray([]);
    }
  }, [isUnselected]);

  /**
   * When ledger is selected
   */
  const handleLedgerSelect = (item: TypeRawCostingLedger) => {
    setLedgerData(item);
  };

  return (
    <main className="relative min-h-screen bg-linear-to-br from-slate-50 via-white to-blue-50 px-6 py-10">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* ================= Header ================= */}
        <header className="relative overflow-hidden rounded-2xl bg-white/70 backdrop-blur border border-slate-200 shadow-lg p-6">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-blue-300/30 blur-3xl rounded-full" />
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
            Tender Costing Sheet
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage costing, margins & raw material expenses
          </p>
        </header>

        {/* ================= Form ================= */}
        <form onSubmit={handleGenerateCostings} className="space-y-4">
          <RawCostingSuggetion
            onSelect={handleLedgerSelect}
            setIsUnselected={setIsUnselected}
          />

          {/* Raw Materials */}
          <RawMaterialSection
            rawMaterialsArray={rawMaterialsArray}
            setRawMaterialsArray={setRawMaterialsArray}
          />

          {/* Making Cost */}
          <MakingCostSection
            allMakingChargesArray={allMakingChargesArray}
            setAllMakingChargesArray={setAllMakingChargesArray}
          />

          {/* Percentage Fields */}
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

          {/* Freight Charges */}
          <FreightChargesSection
            consigneeDetails={consigneeDetails}
            freightChargeArray={freightChargeArray}
            setFreightChargeArray={setFreightChargeArray}
          />

          {/* Submit Button */}
          <button
            disabled={isSubmitting}
            type="submit"
            className="font-semibold group w-full py-5 bg-slate-900 hover:bg-green-700 text-white rounded-4xl text-xl shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-3 active:scale-95 cursor-pointer"
          >
            Upload & Generate Quotation
            <BsPlusLg className="group-hover:rotate-90 transition-transform" />
          </button>
        </form>
      </div>
    </main>
  );
};

export default TenderCostingForm;
