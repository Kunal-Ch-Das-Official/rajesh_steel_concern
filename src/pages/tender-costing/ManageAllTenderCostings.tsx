/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useState } from "react";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import type { TypeTenderCostingSheets } from "../../types/api-response/TypeApiResponse";
import { useSearchTenderCosting } from "../../hooks/use-search/useSearchTenderCosting";
import ManageCostingsTable from "../../components/tender-costings-ui/manage-costings/ManageCostingsTable";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import { toast } from "react-toastify";

type CostingStatus = "APPROVED" | "REJECTED" | "";

const ManageAllTenderCostings: React.FC = () => {
  const [allTenderCostingSheets, setAllTenderCostingSheets] = useState<
    TypeTenderCostingSheets[]
  >([]);

  const [isStatusUpdate, setIsStatusUpdate] = useState(false);
  const [searchTenderCosting, setSearchTenderCosting] = useState("");

  const [currentId, setCurrentId] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  // ---------------- Status Update ----------------
  const [costingStatus, setCostingStatus] = useState<CostingStatus | string>("");
  const [rejectionMessage, serRejectionMessage] = useState("");
  const [isStatusUpdateModalOpen, setIsStatusUpdateModalOpen] =
    useState(false);

  // ---------------- Fetch Costings ----------------
  const fetchAllTenderDocs = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        envConfig.FETCH_TENDER_COSTINGS_URL,
        {
          withCredentials: true,
          params: {
            page: pagination.page,
            limit: pagination.limit,
          },
        }
      );

      const serverData = response?.data;

      if (!serverData || !Array.isArray(serverData.data)) {
        throw new Error("Invalid API response");
      }

      setAllTenderCostingSheets(serverData.data);

      setPagination((prev) => ({
        ...prev,
        ...(serverData.pagination ?? {}),
      }));
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    fetchAllTenderDocs();
  }, [fetchAllTenderDocs, isStatusUpdate]);

  // ---------------- Search ----------------
  const { filteredOutput, getSearchInput } = useSearchTenderCosting({
    data: allTenderCostingSheets,
    setSearchQuery: setSearchTenderCosting,
  });

  const documentsToRender = filteredOutput ?? allTenderCostingSheets;

  // ---------------- Delete ----------------
  const handleDeleteTenderCosting = useCallback(async () => {
    if (!currentId) return;

    try {
      const response = await apiUrl.delete(
        `${envConfig.REMOVE_TENDER_COSTING_URL}/${currentId}`,
        { withCredentials: true }
      );

      if (!response?.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-500">
              Something went wrong. Please try again.
            </p>
          </div>
        );
        return;
      }

      toast.success(
        <div>
          <strong className="text-green-600">Removed!</strong>
          <p className="text-xs text-gray-500">
            Tender document removed successfully.
          </p>
        </div>
      );

      setAllTenderCostingSheets((prev) =>
        prev.filter((doc) => doc.id !== currentId)
      );

      setCurrentId("");
      setIsConfirmed(false);
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [currentId]);

  // ---------------- Status Update ----------------
  const handleUpdateCostingSheetStatus = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!currentId || !costingStatus) return;

      try {
        const payload = {
          costingDecision: costingStatus,
          rejectionMessage:
            costingStatus === "REJECTED" ? rejectionMessage : "",
        };

        const response = await apiUrl.post(
          `${envConfig.UPDATE_TENDER_COSTING_STATUS_URL}/${currentId}`,
          payload,
          { withCredentials: true }
        );

        const data = response?.data;

        if (!data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-500">
                An unexpected error occurred.
              </p>
            </div>
          );
          return;
        }

        toast.success(
          <div>
            <strong className="text-green-600">{data.message}</strong>
            <p className="text-xs text-gray-500">{data.details}</p>
          </div>
        );
      } catch (error) {
        InternalErrorRes(error);
      } finally {
        setIsStatusUpdateModalOpen(false);
        setCurrentId("");
        setCostingStatus("");
        serRejectionMessage("");
        setIsStatusUpdate((prev) => !prev); // ✅ trigger refetch safely
      }
    },
    [currentId, costingStatus, rejectionMessage]
  );

  const pageMetaData = [
    {
      pageName: "Manage tender",
      pageUrl: "/manage-tender",
    },
  ];

  return (
    <div>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="" />

      <ComponentWrapper
        title="Tender Costing"
        desc="Manage all tender costing sheet"
        searchValue={searchTenderCosting}
        onSearchChange={getSearchInput}
        pagination={pagination}
        setPagination={setPagination}
      >
        <ManageCostingsTable
          allCostingData={documentsToRender as any}
          setCurrentId={setCurrentId}
          onDelete={handleDeleteTenderCosting}
          isConfirmed={isConfirmed}
          setIsConfirmed={setIsConfirmed}
          isStatusUpdateModalOpen={isStatusUpdateModalOpen}
          setIsStatusUpdateModalOpen={setIsStatusUpdateModalOpen}
          handleUpdateCostingSheetStatus={handleUpdateCostingSheetStatus}
          costingStatus={costingStatus}
          setCostingStatus={setCostingStatus}
          serRejectionMessage={serRejectionMessage}
        />
      </ComponentWrapper>
    </div>
  );
};

export default ManageAllTenderCostings;
