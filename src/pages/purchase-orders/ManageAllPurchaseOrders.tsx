import React, { useCallback, useEffect, useState } from "react";
import PurchaseOrderTable from "../../components/orders-component/PurchaseOrderTable";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import type { TypePurchaseOrderApiResponse } from "../../types/api-response/TypeApiResponse";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import { usePurchaseOrderSearch } from "../../hooks/use-search/usePurchaseOrderSearch";
import Spinner from "../../utils/ui/spinner/Spinner";
import { toast } from "react-toastify";
import Confirmation from "../../utils/ui/modals/Confirmation";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const ManageAllPurchaseOrders: React.FC = () => {
  const [isRemoved, setIsRemoved] = useState<boolean>(false);

  // ID for Deletion Modal
  const [purchaseOrderIdToDelete, setPurchaseOrderIdToDelete] = useState<
    string | null
  >(null);

const [allPurchaseOrder, setAllPurchaseOrder] = useState<
    TypePurchaseOrderApiResponse[]
  >([]);
  const [search, setSearch] = useState<string>("");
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
      setIsRemoved(false); // Reset the trigger
    }
  }, [pagination.page, pagination.limit]);


  
  useEffect(() => {
    fetchAllPurchaseOrders();
  }, [fetchAllPurchaseOrders, isRemoved]);

  const { filteredOutput, getSearchInput } = usePurchaseOrderSearch({
    data: allPurchaseOrder,
    setSearchQuery: setSearch,
  });

  //! ---------------- Handle Remove ----------------
  const handleRemovePurchaseOrder = async () => {
    if (!purchaseOrderIdToDelete) return;

    try {
      const response = await apiUrl.delete(
        `${envConfig.REMOVE_SINGLE_PURCHASE_ORDER_TEMPORARY_URL}/${purchaseOrderIdToDelete}`,
        { withCredentials: true },
      );

      if (response.data) {
        setIsRemoved(true);
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.details}</p>
          </div>,
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setPurchaseOrderIdToDelete(null);
    }
  };

  const pageMetaData = [
    {
      pageName: "Purchase order",
      pageUrl: "/manage-purchase-orders",
    },
  ];


  return (
    <main>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={""} />
      {/* Remove Confirmation Modal */}
      {purchaseOrderIdToDelete !== null && (
        <Confirmation
          popupTitle="Really Want To Remove?"
          popupDetails="Once the purchase order is removed, it will be removed permanently from the records."
          mountUnmount={true}
          setMountUnmount={() => setPurchaseOrderIdToDelete(null)}
          confirmBtnColor="bg-rose-600 border-rose-600 border rounded-lg text-white hover:text-rose-600 hover:bg-white cursor-pointer"
          confirmBtnText="Remove"
          cancelBtnColor="bg-white border-rose-500 border rounded-lg text-rose-500 hover:text-white hover:bg-rose-500 cursor-pointer"
          cancelBtnText="Cancel"
          confirmHandler={handleRemovePurchaseOrder}
        />
      )}

      {loading ? (
        <Spinner />
      ) : (
        <ComponentWrapper
          title="All purchase order"
          desc="Manage all purchase order of indian railway"
          searchValue={search}
          onSearchChange={getSearchInput}
          pagination={pagination}
          setPagination={setPagination}
        >
          <PurchaseOrderTable
            orders={filteredOutput ? filteredOutput : allPurchaseOrder}
            handleOnClick={setPurchaseOrderIdToDelete} // Triggers Delete Modal
          />
        </ComponentWrapper>
      )}
    </main>
  );
};

export default ManageAllPurchaseOrders;
