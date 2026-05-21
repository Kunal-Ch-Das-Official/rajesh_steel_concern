import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import { toast } from "react-toastify";

import PurchaseOrderUpdateForm from "../../components/orders-component/PurchaseOrderUpdateForm";
import { type TypeDeliveryTimelineDetails } from "../../components/orders-component/PurchaseOrderForm"; // Reuse the type
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import Spinner from "../../utils/ui/spinner/Spinner";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";

import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";

import type {
  TypeConsignee,
  TypePurchaseOrderDetailsResponse,
} from "../../types/api-response/TypeApiResponse";
import type { TypeFileWithProgress } from "../../types/utility-types/InputTypes";

const UpdatePurchaseOrder: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();

  /* ========================== FILE STATES ========================== */
  const [poFile, setPoFile] = useState<TypeFileWithProgress | null>(null);
  const [loaFile, setLoaFile] = useState<TypeFileWithProgress | null>(null);

  /* ========================== DATA STATES ========================== */
  const [purchaseOrderData, setPurchaseOrderData] =
    useState<TypePurchaseOrderDetailsResponse | null>(null);
  const [consigneeData, setConsigneeData] = useState<TypeConsignee[]>([]);

  /* ========================== FORM STATES ========================== */
  const [purchaseOrderNo, setPurchaseOrderNo] = useState<string>("");
  const [orderingParty, setOrderingParty] = useState("");
  const [productCatalogueId, setProductCatalogueId] = useState("");
  const [orderReceiveDate, setOrderReceiveDate] = useState<Date | null>(null);
  const [monthToBeDeliver, setMonthToBeDeliver] = useState<Date | null>(null);
  const [orderedQuantity, setOrderedQuantity] = useState(0);
  const [quantityType, setQuantityType] = useState<"NOS" | "SET">("NOS");
  const [totalWeight, setTotalWeight] = useState<number | null>(null);
  const [deliveryPeriod, setDeliveryPeriod] = useState(0);
  const [inspectionAgency, setInspectionAgency] = useState<string>("");
  const [orderValue, setOrderValue] = useState(0);
  const [securityDepositAmount, setSecurityDepositAmount] = useState<
    number | null
  >(null);
  const [paymentTerms, setPaymentTerms] = useState<string>("");

  // NEW: Timeline Details State (Matches Upload Component)
  const [deliveryTimelineDetails, setDeliveryTimelineDetails] = useState<
    TypeDeliveryTimelineDetails[]
  >([]);

  /* ========================== FETCH PO ========================== */
  const fetchRequestedPurchaseOrder = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_PURCHASE_ORDER_URL}/${orderId}`,
        { withCredentials: true },
      );

      const data = response.data as TypePurchaseOrderDetailsResponse;
      setPurchaseOrderData(data);

      /* ---------- Initialize files ---------- */
      if (data.purchaseOrderDocs?.accessUrl) {
        setPoFile({
          id: crypto.randomUUID(),
          url: data.purchaseOrderDocs.accessUrl,
          progress: 100,
          error: null,
          isRemote: true,
        });
      }
      if (data.letterOfAcceptance?.accessUrl) {
        setLoaFile({
          id: crypto.randomUUID(),
          url: data.letterOfAcceptance.accessUrl,
          progress: 100,
          error: null,
          isRemote: true,
        });
      }

      /* ---------- Initialize form state ---------- */
      setPurchaseOrderNo(data.PONumber ?? "");
      setOrderingParty(data.orderingParty ?? "");
      setProductCatalogueId(data.itemId ?? "");
      setOrderReceiveDate(data.PODate ? new Date(data.PODate) : null);
      setMonthToBeDeliver(
        data.deliveryDate ? new Date(data.deliveryDate) : null,
      );
      setOrderedQuantity(Number(data.orderQuantity ?? 0));
      setQuantityType((data.quantityType as "NOS" | "SET") ?? "NOS");
      setTotalWeight(
        data.orderWeight !== null ? Number(data.orderWeight) : null,
      );
      setDeliveryPeriod(Number(data.deliveryPeriod ?? 0));
      setInspectionAgency(data.inspectionAgency ?? "");
      setOrderValue(Number(data.orderValue ?? 0));
      setSecurityDepositAmount(
        data.securityDeposit !== null ? Number(data.securityDeposit) : null,
      );
      setPaymentTerms(data.paymentTerm ?? "");

      /* ---------- Initialize Timeline Details ---------- */
      // If the DB already has timeline JSON, use it; otherwise, we'll wait for fetchAllConsignee
      if (
        data.deliveryTimelineDetails &&
        Array.isArray(data.deliveryTimelineDetails)
      ) {
        setDeliveryTimelineDetails(
          data.deliveryTimelineDetails as unknown as TypeDeliveryTimelineDetails[],
        );
      }
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [orderId]);

  useEffect(() => {
    fetchRequestedPurchaseOrder();
  }, [fetchRequestedPurchaseOrder]);

  /* ========================== FETCH CONSIGNEE ========================== */
  const fetchAllConsignee = useCallback(async () => {
    if (!purchaseOrderData?.tenderId) return;

    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_CONSIGNEE_BY_TENDERID_URL}/${purchaseOrderData.tenderId}`,
        { withCredentials: true },
      );

      if (Array.isArray(response.data)) {
        setConsigneeData(response.data);

        // If deliveryTimelineDetails is empty (first time update), initialize it from fetched consignees
        if (deliveryTimelineDetails.length === 0) {
          const initialTimeline: TypeDeliveryTimelineDetails[] =
            response.data.map((c) => ({
              location: c.location,
              quantity: Number(c.quantity) || 0,
              quantityType: (c.quantityType as "NOS" | "SET") || "NOS",
              deliveryDate: null,
              state: c.state || "",
              rate: Number(c.rate) || 0,
              consigneeId: c.id,
              startDate: null,
              totalStages: 0,
            }));
          setDeliveryTimelineDetails(initialTimeline);
        }
      }
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [purchaseOrderData?.tenderId, deliveryTimelineDetails.length]);

  useEffect(() => {
    fetchAllConsignee();
  }, [fetchAllConsignee]);

  /* ========================== SYNC TOTAL QUANTITY ========================== */
  useEffect(() => {
    const totalQty = deliveryTimelineDetails.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0,
    );
    setOrderedQuantity(totalQty);
  }, [deliveryTimelineDetails]);

  /* ========================== SUBMIT ========================== */
  const handleUpdatePurchaseOrder = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const formData = new FormData();

    /* ---------- File Management ---------- */
    // Note: If user selects LOA, append with "letter_of_acceptance". If PO, "purchase_order_docs"
    // Assuming documentType logic or similar exists in your Update Form
    if (poFile?.file && !poFile.isRemote) {
      formData.append("purchase_order_docs", poFile.file);
    }
    if (loaFile?.file && !loaFile.isRemote) {
      formData.append("letter_of_acceptance", loaFile.file);
    }

    formData.append("orderingParty", orderingParty);
    formData.append("itemId", productCatalogueId);
    formData.append("PONumber", purchaseOrderNo);
    formData.append(
      "PODate",
      orderReceiveDate ? orderReceiveDate.toISOString() : "",
    );
    formData.append("orderQuantity", String(orderedQuantity));
    formData.append("quantityType", quantityType);
    formData.append("orderWeight", String(totalWeight ?? ""));
    formData.append("deliveryPeriod", String(deliveryPeriod));
    formData.append(
      "deliveryDate",
      monthToBeDeliver ? monthToBeDeliver.toISOString() : "",
    );
    formData.append("inspectionAgency", inspectionAgency);
    formData.append("orderValue", String(orderValue));
    formData.append("paymentTerm", paymentTerms);
    formData.append(
      "securityDeposit",
      securityDepositAmount !== null ? String(securityDepositAmount) : "",
    );

    // NEW: Send Timeline and Consignee IDs as JSON strings (Matches Upload logic)
    formData.append(
      "deliveryTimeline",
      JSON.stringify(deliveryTimelineDetails),
    );
    formData.append(
      "consigneeIds",
      JSON.stringify(consigneeData.map((c) => c.id)),
    );

    try {
      const response = await apiUrl.patch(
        `${envConfig.UPDATE_PURCHASE_ORDER_URL}/${orderId}`,
        formData,
        { withCredentials: true },
      );

      if (!response.data) {
        toast.success("Something went wrong, response were not coming.");
      }
      toast.success("Purchase order updated successfully");
      fetchRequestedPurchaseOrder(); // Refresh data
    } catch (error) {
      InternalErrorRes(error);
    }
  };

  /* ========================== REMOVE CONSIGNEE ========================== */
  const handleRemoveConsignee = (id: string) => {
    setConsigneeData((prev) => prev.filter((c) => c.id !== id));
    setDeliveryTimelineDetails((prev) => prev.filter((t) => t.consigneeId !== id));
  };

  /* ========================== RENDER ========================== */
  if (!purchaseOrderData) return <Spinner />;

  const pageMetaData = [
    { pageName: "Manage order", pageUrl: "/manage-purchase-orders" },
    { pageName: "Update orders", pageUrl: `/update-purchase-order/${orderId}` },
  ];

  return (
    <>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle="Update Purchase orders"
        pageDescription="Update Indian railway and other vendors order from here."
      />

      <PurchaseOrderUpdateForm
        setActions={{
          setPurchaseOrderNo,
          setOrderingParty,
          setProductCatalogueId,
          setOrderReceiveDate,
          setOrderedQuantity,
          setQuantityType,
          setTotalWeight,
          setDeliveryPeriod,
          setMonthToBeDeliver,
          setInspectionAgency,
          setOrderValue,
          setSecurityDepositAmount,
          setPaymentTerms,
          setPoFile,
          setLoaFile,
          // NEW ACTION
          setDeliveryTimelineDetails,
        }}
        values={{
          poNumber: purchaseOrderNo,
          orderingPartyName: orderingParty,
          catalogueId: productCatalogueId,
          orderReceivedDate: orderReceiveDate,
          orderedQuantity,
          quantityType,
          totalWeight,
          timeLine: deliveryPeriod,
          expectedTimeLineInMonth: monthToBeDeliver,
          inspectionAgency,
          orderValuation: orderValue,
          securityDeposit: securityDepositAmount,
          paymentTerms,
          consigneeData,
          poFile,
          loaFile,
          // NEW VALUE
          deliveryTimelineDetails,
        }}
        handler={{
          handleUpdatePurchaseOrder,
          handleRemoveConsignee,
        }}
      />
    </>
  );
};

export default UpdatePurchaseOrder;
