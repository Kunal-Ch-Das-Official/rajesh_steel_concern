import React, {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";

import type { TenderCostingRawData } from "../../types/api-response/TypeApiResponse";
import type {
  TypeAddRawMaterialData,
  TypeFreightCharge,
  TypeMakingCharge,
} from "../../types/component-types/TypeComponentProps";

import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import RejectedCostingUpdateForm from "../../components/tender-costings-ui/RejectedCostingUpdateForm";
import Spinner from "../../utils/ui/spinner/Spinner";

const UpdateRejectedCostingSheet: React.FC = () => {
  const { costingId, tenderId } = useParams<{
    costingId: string;
    tenderId: string;
  }>();

  const navigate = useNavigate();
  const abortControllerRef = useRef<AbortController | null>(null);

  // --- State Definitions ---
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [rawMaterialsArray, setRawMaterialsArray] = useState<
    TypeAddRawMaterialData[]
  >([]);
  const [allMakingChargesArray, setAllMakingChargesArray] = useState<
    TypeMakingCharge[]
  >([]);
  const [freightChargesArray, setFreightChargesArray] = useState<
    TypeFreightCharge[]
  >([]);

  const [gstCharges, setGstCharges] = useState<number>(0);
  const [salesPromotion, setSalesPromotion] = useState<number>(0);
  const [profitMargin, setProfitMargin] = useState<number>(0);

  // --- Memoized Breadcrumbs ---
  const pageMetaData = useMemo(
    () => [
      { pageName: "Manage tender", pageUrl: "/manage-tender" },
      { pageName: "Tender preview", pageUrl: `/preview-tender/${tenderId}` },
      {
        pageName: "Update costing",
        pageUrl: `/update-costing-sheet/${costingId}/${tenderId}`,
      },
    ],
    [costingId, tenderId],
  );

  // --- Fetch Logic with Cleanup ---
  useEffect(() => {
    if (!costingId || !tenderId) return;

    const fetchData = async () => {
      abortControllerRef.current = new AbortController();
      setIsLoading(true);

      try {
        const response = await apiUrl.get(
          `${envConfig.FETCH_TENDER_COSTING_RAW_DATA_URL}/${costingId}`,
          {
            withCredentials: true,
            signal: abortControllerRef.current.signal,
          },
        );

        const rawData: TenderCostingRawData[] = response.data;

        if (rawData && rawData.length > 0) {
          const data = rawData[0];

          // Sanitize and Format Raw Materials
          const formattedMaterials: TypeAddRawMaterialData[] = (
            data.rawMaterials || []
          ).map((rm) => ({
            itemName: rm.itemName || "Unnamed Item",
            ratePerKg: String(rm.ratePerKg ?? "0"),
            weightPerPcs: String(rm.weightPerPcs ?? "0"),
            inwardCarriageCharge: Number(rm.inwardCarriageCharge ?? 0),
          }));

          setRawMaterialsArray(formattedMaterials);
          setAllMakingChargesArray(data.makingCharges || []);
          setFreightChargesArray(data.freightCharges || []);
          setGstCharges(Number(data.gstCharges) || 0);
          setSalesPromotion(Number(data.salesPromotion) || 0);
          setProfitMargin(Number(data.profitMargin) || 0);
        }
      } catch (error: any) {
        if (error.name !== "CanceledError") {
          console.error("Fetch Error:", error);
          InternalErrorRes(error);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [costingId, tenderId]);

  // --- Submission Handler ---
  const handleGenerateCostings = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      // 1. Validation Logic
      if (freightChargesArray.length === 0) {
        toast.error("At least one freight charge entry is required.");
        return;
      }

      const isFreightValid = freightChargesArray.every((e) => {
        const rate = Number(e.rate);
        return !isNaN(rate) && rate >= 0;
      });

      if (!isFreightValid) {
        toast.warning(
          <div>
            <strong className="text-amber-600">Invalid Freight!</strong>
            <p className="text-xs text-gray-800">
              Please ensure all freight rates are valid numbers.
            </p>
          </div>,
        );
        return;
      }

      // 2. Prepare Payload
      const inwardCarriageArrayPayload = rawMaterialsArray.map((data) => ({
        weight: data.weightPerPcs,
        rate: data.inwardCarriageCharge,
      }));

      const payload = {
        requiredRawItems: rawMaterialsArray,
        inwardCarriage: inwardCarriageArrayPayload,
        makingCharges: allMakingChargesArray,
        freightCharges: freightChargesArray,
        salesPromotion,
        profitMargin,
        gstCharges,
      };

      // 3. API Call
      setIsSubmitting(true);
      try {
        const response = await apiUrl.patch(
          `${envConfig.UPDATE_TENDER_COSTING_SHEET_URL}/${costingId}`,
          payload,
          { withCredentials: true },
        );

        if (response.data) {
          toast.success(
            <div>
              <strong className="text-green-600">
                {response.data.message || "Updated!"}
              </strong>
              <p className="text-xs text-gray-800">
                {response.data.details || "Costing sheet saved successfully."}
              </p>
            </div>,
          );
          // Small delay ensures toast is visible before DOM swap
          setTimeout(() => navigate(`/preview-tender/${tenderId}`), 100);
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      allMakingChargesArray,
      costingId,
      freightChargesArray,
      gstCharges,
      profitMargin,
      salesPromotion,
      rawMaterialsArray,
      navigate,
      tenderId,
    ],
  );

  if (isLoading) return <Spinner />;

  return (
    <main className="p-4 opacity-100 transition-opacity duration-300">
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle="Update Costing Sheet"
      />

      <section className={isSubmitting ? "pointer-events-none opacity-50" : ""}>
        <RejectedCostingUpdateForm
          gstCharges={gstCharges}
          setGstCharges={setGstCharges}
          salesPromotion={salesPromotion}
          setSalesPromotion={setSalesPromotion}
          profitMargin={profitMargin}
          setProfitMargin={setProfitMargin}
          rawMaterialsArray={rawMaterialsArray}
          setRawMaterialsArray={setRawMaterialsArray}
          allMakingChargesArray={allMakingChargesArray}
          setAllMakingChargesArray={setAllMakingChargesArray}
          freightChargeArray={freightChargesArray}
          setFreightChargeArray={setFreightChargesArray}
          handleGenerateCostings={handleGenerateCostings}
        />
      </section>

      {isSubmitting && (
        <div className="fixed inset-0 bg-white/20 backdrop-blur-sm flex items-center justify-center z-50">
          <Spinner />
        </div>
      )}
    </main>
  );
};

export default UpdateRejectedCostingSheet;
