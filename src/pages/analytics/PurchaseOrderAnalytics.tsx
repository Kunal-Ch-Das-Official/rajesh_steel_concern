import React, { useCallback, useEffect, useState } from "react";
import PoAnalyticsComponent from "../../analytics/purchase-order/PoAnalyticsComponent";
import type { TypePurchaseOrderApiResponse } from "../../types/api-response/TypeApiResponse";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import Spinner from "../../utils/ui/spinner/Spinner";

const PurchaseOrderAnalytics: React.FC = () => {
  const [allPurchaseOrder, setAllPurchaseOrder] = useState<
    TypePurchaseOrderApiResponse[]
  >([]);

  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  //! ---------------- Fetch All Purchase Order ----------------
  const fetchAllPurchaseOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiUrl.get(envConfig.FETCH_PURCHASE_ORDER_URL, {
        withCredentials: true,
        params: {
          page: pagination.page,
          limit: pagination.limit,
        },
      });

      const serverResponse = response?.data;
      if (!serverResponse || !Array.isArray(serverResponse.data)) {
        throw new Error("Invalid API response");
      }

      setAllPurchaseOrder(serverResponse.data);
      setPagination((prev) => ({
        ...prev,
        ...(serverResponse.pagination ?? {}),
      }));
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    fetchAllPurchaseOrders();
  }, [fetchAllPurchaseOrders]);

  return (
    <div>
      {loading === true ? (
        <Spinner />
      ) : (
        <PoAnalyticsComponent data={allPurchaseOrder} pagination={pagination} />
      )}
    </div>
  );
};

export default PurchaseOrderAnalytics;
