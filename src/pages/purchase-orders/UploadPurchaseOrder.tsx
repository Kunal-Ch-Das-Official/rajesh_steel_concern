import React, { useCallback, useEffect, useState } from "react";
import PurchaseOrderForm, {
  type TypeDeliveryTimelineDetails,
} from "../../components/orders-component/PurchaseOrderForm";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { useNavigate, useParams } from "react-router";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import type {
  TypeConsignee,
  TypeProductCatalogue,
} from "../../types/api-response/TypeApiResponse";
import type { TypeSingleUploadInput } from "../../types/component-types/TypeComponentProps";
import { toast } from "react-toastify";

const UploadPurchaseOrder: React.FC = () => {
  const navigate = useNavigate();
  const { tenderId } = useParams<{ tenderId: string }>();

  if (!tenderId) {
    throw new Error("Tender ID missing in route params.");
  }

  /* -------------------- FORM STATES -------------------- */
  const [documentType, setDocumentType] = useState<string>("");
  const [selectedFile, setSelectedFile] =
    useState<TypeSingleUploadInput | null>(null);
  const [purchaseOrderNo, setPurchaseOrderNo] = useState<string | null>(null);
  const [orderingParty, setOrderingParty] = useState<string>("");
  const [productCatalogueId, setProductCatalogueId] = useState<string | null>(
    null,
  );
  const [orderReceiveDate, setOrderReceiveDate] = useState<Date | null>(null);
  const [orderedQuantity, setOrderedQuantity] = useState<number>(0);
  const [totalWeight, setTotalWeight] = useState<number>(0);
  const [inspectionAgency, setInspectionAgency] = useState<string | null>(null);
  const [orderValue, setOrderValue] = useState<number>(0);
  const [securityDepositAmount, setSecurityDepositAmount] = useState<
    number | null
  >(null);
  const [paymentTerms, setPaymentTerms] = useState<string | null>(null);
  const [consigneeData, setConsigneeData] = useState<TypeConsignee[]>([]);
  const [singleProductWeight, setSingleProductWeight] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // NEW: Timeline Details State
  const [deliveryTimelineDetails, setDeliveryTimelineDetails] = useState<
    TypeDeliveryTimelineDetails[]
  >([]);

  console.log("deliveryTimelineDetails", deliveryTimelineDetails);
  /* -------------------- BREADCRUMB -------------------- */
  const pageMetaData = [
    { pageName: "Manage tender", pageUrl: "/manage-tender" },
    { pageName: "Upload orders", pageUrl: `/new-purchase-order/${tenderId}` },
  ];

  /* -------------------- FETCH PRODUCT CATALOGUE -------------------- */
  const fetchProductCatalogue = useCallback(async () => {
    if (!productCatalogueId) return;
    try {
      const response = await apiUrl.get<TypeProductCatalogue>(
        `${envConfig.PREVIEW_PRODUCT_CATALOGUE_URL}/${productCatalogueId}`,
        { withCredentials: true },
      );
      setSingleProductWeight(response.data.itemWeight ?? 0);
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [productCatalogueId]);

  useEffect(() => {
    fetchProductCatalogue();
  }, [fetchProductCatalogue]);

  /* -------------------- FETCH CONSIGNEE & INIT TIMELINE -------------------- */
  const fetchAllConsignee = useCallback(async () => {
    try {
      const response = await apiUrl.get<TypeConsignee[]>(
        `${envConfig.FETCH_CONSIGNEE_BY_TENDERID_URL}/${tenderId}`,
        { withCredentials: true },
      );

      console.log("response.data", response.data);
      if (Array.isArray(response.data)) {
        setConsigneeData(response.data);

        // Initialize timeline based on fetched consignees
        const initialTimeline: TypeDeliveryTimelineDetails[] =
          response.data.map((c) => ({
            consigneeId: c.id,
            location: c.location,
            quantity: Number(c.quantity) || 0,
            quantityType: (c.quantityType as "NOS" | "SET") || "NOS",
            deliveryDate: null,
            state: c.state || "",
            rate: Number(c.rate) || 0,
            startDate: null,
            totalStages: 0,
          }));
        setDeliveryTimelineDetails(initialTimeline);
      }
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [tenderId]);

  useEffect(() => {
    fetchAllConsignee();
  }, [fetchAllConsignee]);

  /* -------------------- SYNC TOTAL QUANTITY -------------------- */
  useEffect(() => {
    // If the user edits quantities in the timeline, we sync the header quantity
    const totalQty = deliveryTimelineDetails.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0,
    );
    setOrderedQuantity(totalQty);
  }, [deliveryTimelineDetails]);

  /* -------------------- REGISTER PURCHASE ORDER -------------------- */
  const handleRegisterPurchaseOrder = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    /* --- Add 'return' to your guards --- */
    if (!productCatalogueId) {
      toast.warning("Please select product catalogue.");
      return; // Stop here
    }
    if (!selectedFile?.file) {
      toast.warning("Please upload the document.");
      return; // Stop here
    }
    if (!documentType) {
      toast.warning("Please select document type.");
      return; // Stop here
    }

    const purchaseOrderForm = new FormData();
    if (selectedFile?.file) {
      purchaseOrderForm.append(documentType, selectedFile.file);
    }

    const appendValid = (key: string, value: any) => {
      if (value !== undefined && value !== null && value !== "") {
        purchaseOrderForm.append(
          key,
          value instanceof Date ? value.toISOString() : String(value),
        );
      }
    };

    appendValid("orderingParty", orderingParty);
    appendValid("itemId", productCatalogueId);
    appendValid("PONumber", purchaseOrderNo);
    appendValid("PODate", orderReceiveDate);
    appendValid("orderQuantity", orderedQuantity);
    appendValid("orderWeight", totalWeight);
    appendValid("inspectionAgency", inspectionAgency);
    appendValid("orderValue", orderValue);
    appendValid("paymentTerm", paymentTerms);
    appendValid("securityDeposit", securityDepositAmount);

    // Send the detailed distribution timeline as a JSON string
    purchaseOrderForm.append(
      "deliveryTimeline",
      JSON.stringify(deliveryTimelineDetails),
    );
    purchaseOrderForm.append(
      "consigneeIds",
      JSON.stringify(consigneeData.map((d) => d.id)),
    );

    try {
      setIsSubmitting(true);
      const response = await apiUrl.post(
        `${envConfig.REGISTER_PURCHASE_ORDER_URL}/${tenderId}`,
        purchaseOrderForm,
        { withCredentials: true },
      );
      toast.success(response.data.message);
      navigate("/manage-purchase-orders");
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle="The Purchase orders"
        pageDescription="Upload Indian railway and other vendors order from here.."
      />

      <PurchaseOrderForm
        documentType={documentType}
        setDocumentType={setDocumentType}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        setPurchaseOrderNo={setPurchaseOrderNo}
        setOrderingParty={setOrderingParty}
        setProductCatalogueId={setProductCatalogueId}
        orderReceiveDate={orderReceiveDate}
        setOrderReceiveDate={setOrderReceiveDate}
        orderedQuantity={orderedQuantity}
        singleProductWeight={singleProductWeight}
        setTotalWeight={setTotalWeight}
        inspectionAgency={inspectionAgency}
        setInspectionAgency={setInspectionAgency}
        setOrderValue={setOrderValue}
        setSecurityDepositAmount={setSecurityDepositAmount}
        setPaymentTerms={setPaymentTerms}
        handleRegisterPurchaseOrder={handleRegisterPurchaseOrder}
        // NEW PROPS
        deliveryTimelineDetails={deliveryTimelineDetails}
        setDeliveryTimelineDetails={setDeliveryTimelineDetails}
      />
    </>
  );
};

export default UploadPurchaseOrder;
