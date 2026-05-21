import React, { useEffect, useState } from "react";
import TenderCostingForm from "../../components/tender-costings-ui/TenderCostingForm";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { useNavigate, useParams } from "react-router";
import type { TypeConsignee } from "../../types/api-response/TypeApiResponse";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import { toast } from "react-toastify";
import type {
  TypeAddRawMaterialData,
  TypeFreightCharge,
  TypeMakingCharge,
} from "../../types/component-types/TypeComponentProps";
import type { TypeRawCostingLedger } from "../../utils/ledger-input/RawCostingSuggetion";

const CreateNewCosting: React.FC = () => {
  const navigate = useNavigate();
  const { tenderId } = useParams<{ tenderId?: string }>();

  const [isLedgerUnselected, setIsLedgerUnselected] = useState<boolean>(false);
  const [ledgerData, setLedgerData] = useState<TypeRawCostingLedger | null>(
    null,
  );
  const [consigneeData, setConsigneeData] = useState<TypeConsignee[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [gstCharges, setGstCharges] = useState<number>(0);
  const [salesPromotion, setSalesPromotion] = useState<number>(0);
  const [profitMargin, setProfitMargin] = useState<number>(0);

  const [rawMaterialsArray, setRawMaterialsArray] = useState<
    TypeAddRawMaterialData[]
  >([]);
  const [allMakingChargesArray, setAllMakingChargesArray] = useState<
    TypeMakingCharge[]
  >([]);
  const [freightChargesArray, setFreightChargesArray] = useState<
    TypeFreightCharge[]
  >([]);

  /* ================= FETCH CONSIGNEE ================= */

  useEffect(() => {
    if (!tenderId) return;

    const fetchConsignee = async () => {
      try {
        const response = await apiUrl.get(
          `${envConfig.FETCH_CONSIGNEE_BY_TENDERID_URL}/${tenderId}`,
          { withCredentials: true },
        );

        if (!response.data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-800">
                Unable to fetch consignee details.
              </p>
            </div>,
          );
          return;
        }

        setConsigneeData(response.data);
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    };

    fetchConsignee();
  }, [tenderId]);

  /* ================= SUBMIT ================= */

  const handleGenerateCostings = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!tenderId) {
      toast.error("Tender ID missing.");
      return;
    }

    if (rawMaterialsArray.length === 0) {
      toast.warning("Please add raw materials.");
      return;
    }

    if (freightChargesArray.length === 0) {
      toast.warning("Freight charges missing.");
      return;
    }

    /* Validate freight */
    const allRatesValid = freightChargesArray.every((e) => {
      const rate = Number(e.rate);
      return !Number.isNaN(rate) && rate > 0;
    });

    if (!allRatesValid) {
      toast.warning(
        <div>
          <strong className="text-amber-600">Unprocessable!</strong>
          <p className="text-xs text-gray-800">
            All consignees must have freight charges.
          </p>
        </div>,
      );
      return;
    }

    /* Validate raw materials */
    const invalidRawMaterial = rawMaterialsArray.some((rm) => {
      return (
        !rm.itemName ||
        Number(rm.ratePerKg) <= 0 ||
        Number(rm.weightPerPcs) <= 0
      );
    });

    if (invalidRawMaterial) {
      toast.warning("Invalid raw material data.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        requiredRawItems: rawMaterialsArray,
        makingCharges: allMakingChargesArray,
        freightCharges: freightChargesArray,
        salesPromotion,
        profitMargin,
        gstCharges,
      };

      const response = await apiUrl.post(
        `${envConfig.NEW_COSTING_CREATION_URL}/${tenderId}`,
        payload,
        { withCredentials: true },
      );

      if (!response.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-800">Unexpected error occurred.</p>
          </div>,
        );
        return;
      }

      navigate("/manage-tender");
      toast.success(
        <div>
          <strong className="text-green-600">{response.data.message}</strong>
        </div>,
      );
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ================= BREADCRUMB ================= */

  const pageMetaData = [
    {
      pageName: "Manage tender",
      pageUrl: "/manage-tender",
    },
    {
      pageName: "Create costings",
      pageUrl: `/create-new-costing/${tenderId}`,
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="" />

      <TenderCostingForm
        consigneeDetails={consigneeData}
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
        setLedgerData={setLedgerData}
        ledgerData={ledgerData}
        handleGenerateCostings={handleGenerateCostings}
        isSubmitting={isSubmitting}
        isUnselected={isLedgerUnselected}
        setIsUnselected={setIsLedgerUnselected}
      />
    </main>
  );
};

export default CreateNewCosting;
