import React, { useCallback, useEffect, useState } from "react";
import PurchaseOrderPreview from "../../components/orders-component/PurchaseOrderPreview";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { useParams } from "react-router";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import type { TypePurchaseOrderDetailsResponse } from "../../types/api-response/TypeApiResponse";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import Spinner from "../../utils/ui/spinner/Spinner";

const PreviewPurchaseOrder: React.FC = () => {
  const { orderId }: { orderId?: string | null } = useParams();
  const [purchaseOrderData, setPurchaseOrderData] =
    useState<TypePurchaseOrderDetailsResponse | null>(null);

  const fetchRequestedPurchaseOrder = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_PURCHASE_ORDER_URL}/${orderId}`,
        {
          withCredentials: true,
        }
      );

      const serverResponse = response.data;
      console.log("serverResponse", serverResponse)

      if (!serverResponse) {
        throw new Error("Invalid API response");
      } else {
        setPurchaseOrderData(serverResponse);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  }, [orderId]);

  useEffect(() => {
    fetchRequestedPurchaseOrder();
  }, [fetchRequestedPurchaseOrder]);

  const pageMetaData = [
    {
      pageName: "Purchase order",
      pageUrl: "/manage-purchase-orders",
    },
    {
      pageName: "Preview purchase order",
      pageUrl: `/preview-purchase-order/${orderId}`,
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle={"Preview purchase order"}
      />

      {purchaseOrderData ? (
        <PurchaseOrderPreview apiResponse={purchaseOrderData} />
      ) : (
        <Spinner />
        
      )}
    </main>
  );
};

export default PreviewPurchaseOrder;
