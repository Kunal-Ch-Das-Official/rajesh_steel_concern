import React, { useCallback, useEffect, useState } from "react";
import PurchaseRawGoodsForm from "../../components/raw-materials/raw-goods-purchase-forms/OneRawMaterialPurchaseForm";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";
import Spinner from "../../utils/ui/spinner/Spinner";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import { useNavigate, useParams, useSearchParams } from "react-router";
import PurchaseRawGoodsByOrderForm from "../../components/raw-materials/raw-goods-purchase-forms/PurchaseRawGoodsByOrderForm";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const OneRawMaterialPurchase: React.FC = () => {
  const [searchParams] = useSearchParams();

  const latePurchase = searchParams.get("latePurchase");
  const isLatePurchase = latePurchase === "true";
  const { itemId, orderId }: { itemId?: string; orderId?: string; } =
    useParams();
  const navigate = useNavigate();
  // State management
  const [purchaseOrderId, setPurchaseOrderId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(0);
  const [purchaseDate, setPurchaseDate] = useState<Date | null>(null);
  const [itemMovedTo, setItemMovedTo] = useState<string>("");
  const [sellerName, setSellerName] = useState<string>("");
  const [quantityWeight, setQuantityWeight] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [recordId, setRecordId] = useState<string>("");

  const fetchProductionRecord = useCallback(async () => {
    const response = await apiUrl.get(
      `${envConfig.FETCH_PRODUCTION_RECORD_BY_PO_URL}/${orderId}`,
      {
        withCredentials: true,
      },
    );

    if (!response.data) {
      toast.error(
        <div>
          <strong className="text-rose-600">Failed!</strong>
          <p className="text-xs text-gray-800">
            Something went wrong! Response were not coming. Please try again.
          </p>
        </div>,
      );
    } else {
      setRecordId(response.data.id);
    }
  }, [orderId]);

  useEffect(() => {
    fetchProductionRecord();
  }, [fetchProductionRecord]);

  const handleAddPurchaseRecord = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    const payload = {
      purchaseOrderId: !orderId ? purchaseOrderId : orderId,
      quantity,
      materialId: itemId,
      purchaseDate,
      itemMovedTo,
      sellerName,
      quantityWeight,
    };

    try {
      setIsLoading(true);

      const response = await apiUrl.post(
        envConfig.ENTRY_SINGLE_RAW_GOOD_PURCHASE_URL,
        payload,
        {
          withCredentials: true,
        },
      );

      if (!response.data) {
        throw new Error(
          "Something went wrong, Please try again or contact to support team.",
        );
      } else {
        if (isLatePurchase) {
          navigate(`/preview-production-record/${recordId}`);
        } else if (orderId && itemId) {
          navigate(`/production-record/${orderId}`);
        }

        toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-500">{response.data.details}</p>
          </div>,
        );
        (event.target as HTMLFormElement).reset();
        setPurchaseDate(null);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  };

  const rawMaterialMetaData = [
    {
      pageName: "Manage all materials",
      pageUrl: "/manage-all-raw-materials",
    },
    {
      pageName: "Purchase materials",
      pageUrl: `/purchase-raw-material/${itemId}`,
    },
  ];

  const productionRecordMetaData = [
    {
      pageName: "Manage Record",
      pageUrl: `/production-record/${orderId}`,
    },
    {
      pageName: "Purchase materials",
      pageUrl: `/purchase-raw-material/${itemId}/${orderId}`,
    },
  ];
  return (
    <>
      <PrivateBreadCrumb
        pageTitle="Purchase Raw Materials"
        pageDescription="Review assigned raw materials before starting production"
        pageMeta={orderId ? productionRecordMetaData : rawMaterialMetaData}
      />

      <section>
        {isLoading === true ? (
          <Spinner />
        ) : (
          <>
            {itemId && orderId ? (
              <PurchaseRawGoodsByOrderForm
                handleSubmit={handleAddPurchaseRecord}
                purchaseDate={purchaseDate}
                setPurchaseDate={setPurchaseDate}
                setQuantity={setQuantity}
                setSellerName={setSellerName}
                setItemMovedTo={setItemMovedTo}
                setQuantityWeight={setQuantityWeight}
                isLoading={isLoading}
              />
            ) : itemId ? (
              <PurchaseRawGoodsForm
                handleSubmit={handleAddPurchaseRecord}
                setPurchaseOrderId={setPurchaseOrderId}
                purchaseDate={purchaseDate}
                setPurchaseDate={setPurchaseDate}
                setQuantity={setQuantity}
                setSellerName={setSellerName}
                setItemMovedTo={setItemMovedTo}
                isLoading={isLoading}
              />
            ) : null}
          </>
        )}
      </section>
    </>
  );
};

export default OneRawMaterialPurchase;
