/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useCallback } from "react";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import { useSearchTenderDocs } from "../../hooks/use-search/useSearchTenderDocs";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import TenderDocumentsTable from "../../components/tender-operations/TenderDocumentsTable";
import type { TypeAllTenderDocument } from "../../types/component-types/TypeComponentProps";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { toast } from "react-toastify";
import Spinner from "../../utils/ui/spinner/Spinner";
import NotAvailableFallback from "../../utils/ui/not-available-fallback/NotAvailableFallback";

const TenderManagementPage: React.FC = () => {
  const [allTenderDocs, setTenderDocs] = useState<TypeAllTenderDocument[]>([]);
  const [searchTender, setSearchTender] = useState("");

  const [currentId, setCurrentId] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  /* ---------------- FETCH DOCUMENTS ---------------- */
  const fetchAllTenderDocs = useCallback(async () => {
    try {
      const response = await apiUrl.get(envConfig.FETCH_TENDER_DOCS_URL, {
        withCredentials: true,
      });

      const docs = response.data;

      if (!Array.isArray(docs)) {
        throw new Error("Invalid API response");
      }

      setTenderDocs(docs);
      setPagination((prev) => ({
        ...prev,
        total: docs.length,
      }));
    } catch (error) {
      InternalErrorRes(error);
    }
  }, []);

  useEffect(() => {
    fetchAllTenderDocs();
  }, [fetchAllTenderDocs]);

  /* ---------------- DELETE DOCUMENT ---------------- */
  const handleDeleteTenderDoc = useCallback(async () => {
    if (!currentId) return;

    try {
      const response = await apiUrl.delete(
        `${envConfig.REMOVE_SINGLE_TENDER_DOCS_URL}/${currentId}`,
        { withCredentials: true },
      );

      if (!response.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-500">
              Something went wrong, response were not coming.
            </p>
          </div>,
        );
      } else {
        toast.success(
          <div>
            <strong className="text-green-600">Removed!</strong>
            <p className="text-xs text-gray-500">
              Tender document removed successfully.
            </p>
          </div>,
        );
      }

      setTenderDocs((prev) => prev.filter((doc) => doc.id !== currentId));
      setIsConfirmed(false);
      setCurrentId("");
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [currentId]);

  /* ---------------- SEARCH ---------------- */
  const { filteredOutput, getSearchInput } = useSearchTenderDocs({
    data: allTenderDocs,
    setSearchQuery: setSearchTender,
  });

  const documentsToRender = filteredOutput ?? allTenderDocs;

  const pageMetaData = [
    {
      pageName: "Manage tender",
      pageUrl: "/manage-tender",
    },
  ];

  return (
    <div>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={""} />
      <ComponentWrapper
        title="Tender Documents"
        desc="Manage all tender documents"
        searchValue={searchTender}
        onSearchChange={getSearchInput}
        pagination={pagination}
        setPagination={setPagination}
      >
        {!documentsToRender ? (
          <Spinner />
        ) : documentsToRender.length === 0 ? (
          <NotAvailableFallback />
        ) : (
          <TenderDocumentsTable
            documents={documentsToRender as TypeAllTenderDocument[]}
            setCurrentId={setCurrentId}
            onDelete={handleDeleteTenderDoc}
            isConfirmed={isConfirmed}
            setIsConfirmed={setIsConfirmed}
          />
        )}
      </ComponentWrapper>
    </div>
  );
};

export default TenderManagementPage;
