import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import CreateDispatchForm from "../../components/orders-component/CreateDispatchForm";
import apiUrl from "../../apis/apiUrl";
import type { TypePurchaseOrderDetailsResponse } from "../../types/api-response/TypeApiResponse";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import Spinner from "../../utils/ui/spinner/Spinner";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const DispatchProduct: React.FC = () => {
  const { purchaseOrderId }: { purchaseOrderId?: string } = useParams();

  const [purchaseOrderData, setPurchaseOrderData] =
    useState<TypePurchaseOrderDetailsResponse | null>(null);

  const fetchRequestedPurchaseOrder = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_PURCHASE_ORDER_URL}/${purchaseOrderId}`,
        {
          withCredentials: true,
        },
      );

      const serverResponse = response.data;

      if (!serverResponse) {
        throw new Error("Invalid API response");
      } else {
        setPurchaseOrderData(serverResponse);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  }, [purchaseOrderId]);

  useEffect(() => {
    fetchRequestedPurchaseOrder();
  }, [fetchRequestedPurchaseOrder]);

  const pageMetaData = [
    {
      pageName: "Manage All PO",
      pageUrl: `/manage-purchase-orders`,
    },

    {
      pageName: "Preview Po",
      pageUrl: `/preview-purchase-order/${purchaseOrderData?.id}`,
    },
    {
      pageName: "Dispatch",
      pageUrl: `/dispatch/${purchaseOrderData?.id}`,
    },
  ];

  return (
    <div>
      <PrivateBreadCrumb
        pageTitle="Product Dispatch Form"
        pageDescription="Store dispatch information add dispatch documents and meta information."
        pageMeta={pageMetaData}
        isHideStatic
      />
      {!purchaseOrderData ? (
        <Spinner />
      ) : (
        <CreateDispatchForm purchaseOrderDetails={purchaseOrderData} />
      )}
    </div>
  );
};

export default DispatchProduct;
