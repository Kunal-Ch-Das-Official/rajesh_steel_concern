import React, { useCallback, useEffect, useState } from "react";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import ProductionRecordCard from "../../components/productions/ProductionRecordCard";
import ProductionPortalHeader from "../../components/productions/ProductionPortalHeader";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import type { TypeProductionRecordResponse } from "../../types/api-response/TypeApiResponse";
import { useProductionRecordSearch } from "../../hooks/use-search/useProductionRecordSearch";
import Spinner from "../../utils/ui/spinner/Spinner";
import { Inbox } from "lucide-react";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const ManageAllProductionRecords: React.FC = () => {
  const [productionRecords, setProductionRecords] = useState<
    TypeProductionRecordResponse[]
  >([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const fetchAllProductionRecord = useCallback(async () => {
    try {
      setLoading(true);

      const { data } = await apiUrl.get(
        envConfig.FETCH_ALL_PRODUCTION_RECORDS_URL,
        {
          withCredentials: true,
          params: {
            page: pagination.page,
            limit: pagination.limit,
          },
        },
      );

      // Your JSON structure has data nested inside a 'data' key: { data: [...], pagination: {...} }
      if (!data || !Array.isArray(data.data)) {
        throw new Error("Invalid API response structure");
      }

      setProductionRecords(data.data);
      setPagination(data.pagination);
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    fetchAllProductionRecord();
  }, [fetchAllProductionRecord]);

  const { filteredOutput, getSearchInput } = useProductionRecordSearch({
    data: productionRecords,
    setSearchQuery: setSearch,
  });

  /**
   * Logic Adjustment:
   * If there is an active search string, we strictly use filteredOutput.
   * Otherwise, we show the full records from the current page.
   */
  const recordsToRender =
    search.trim() !== "" ? filteredOutput : productionRecords;

  const pageMetaData = [
    {
      pageName: "Production record",
      pageUrl: "/manage-production-records",
    },
  ];

  return (
    <>
      <main>
        <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={""} />

        <ComponentWrapper
          title="All production records"
          desc="Search and manage all production records from here."
          searchValue={search}
          onSearchChange={getSearchInput}
          pagination={pagination}
          setPagination={setPagination}
        >
          {loading ? (
            <div className="flex justify-center py-20">
              <Spinner />
            </div>
          ) : (
            <>
              {recordsToRender?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                    <Inbox className="w-8 h-8 text-slate-400" />
                  </div>

                  <h3 className="text-sm font-semibold text-slate-700">
                    {search ? "No matches found!" : "No Records Exist!"}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    {search
                      ? "Try adjusting your search keywords."
                      : "There are currently no production records in the system."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <ProductionPortalHeader />
                  <div className="divide-y divide-slate-100">
                    {recordsToRender?.map((record) => (
                      <ProductionRecordCard
                        key={record.id}
                        data={record as any}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </ComponentWrapper>
      </main>
    </>
  );
};

export default ManageAllProductionRecords;
