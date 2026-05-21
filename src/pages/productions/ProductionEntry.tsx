import React, { useCallback, useEffect, useState } from "react";
import ManufacturingDashboard, {
  type TypeManufacturingStep,
} from "../../components/productions/production-process/ManufacturingDashboard";
import ComponentWrapper from "../../utils/ui/component-wrapper/ComponentWrapper";
import { useSearchUnfinishedProcess } from "../../hooks/use-search/useSearchUnfinishedProcess";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const ProductionEntry: React.FC = () => {
  const [searchProcess, setSearchProcess] = useState<string>("");
  const [allUnfinishedProcess, setAllUnfinishedProcess] = useState<
    TypeManufacturingStep[]
  >([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const fetchAllUnfinishedProcess = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        envConfig.FETCH_UNFINISHED_PROCESS_URL,
        {
          withCredentials: true,
          params: {
            page: pagination.page,
            limit: pagination.limit,
          },
        },
      );

      const serverData = response?.data;

      if (!serverData || !Array.isArray(serverData.data)) {
        throw new Error("Invalid API response");
      }

      setAllUnfinishedProcess(serverData.data);

      setPagination((prev) => ({
        ...prev,
        ...(serverData.pagination ?? {}),
      }));
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    fetchAllUnfinishedProcess();
  }, [fetchAllUnfinishedProcess]);

  const { filteredOutput, getSearchInput } = useSearchUnfinishedProcess({
    data: allUnfinishedProcess,
    setSearchQuery: setSearchProcess,
  });

  const documentsToRender = filteredOutput ?? allUnfinishedProcess;



    const pageMetaData = [
    {
      pageName: "Unfinished Process",
      pageUrl: `/manufacturing-dashboard`,
    },
  ];


  return (
    <main>
      <PrivateBreadCrumb
        pageTitle=""
        pageDescription=""
        pageMeta={pageMetaData}
      />
      <ComponentWrapper
        title="Production entries."
        desc="Here all processes are unfinished"
        searchValue={searchProcess}
        onSearchChange={getSearchInput}
        pagination={pagination}
        setPagination={setPagination}
      >
        <ManufacturingDashboard data={documentsToRender} />
      </ComponentWrapper>
    </main>
  );
};

export default ProductionEntry;
