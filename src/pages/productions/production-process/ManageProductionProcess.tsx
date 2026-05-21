import React, { useCallback, useEffect, useState } from "react";
import ManageAllProductionProcess from "../../../components/productions/production-process/ManageAllProductionProcess";
import { type TypeProductionProcessResponse } from "../../../types/api-response/TypeApiResponse";
import { useParams } from "react-router";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import Spinner from "../../../utils/ui/spinner/Spinner";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const ManageProductionProcess: React.FC = () => {
  const { recordId }: { recordId?: string | null } = useParams();
  const [productionProcess, setProductionProcess] = useState<
    TypeProductionProcessResponse[]
  >([]);

  const fetchProductionProcess = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_PRODUCTION_PROCESS_BY_RECORD_URL}/${recordId}`,
        {
          withCredentials: true,
        }
      );

      if (!response.data) {
        throw new Error(
          "Something went wrong, Api response were not coming, try again or contact to support."
        );
      } else {
        setProductionProcess(response.data);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  }, [recordId]);

  useEffect(() => {
    fetchProductionProcess();
  }, [fetchProductionProcess]);

    const pageMetaData = [
    {
      pageName: "Production record",
      pageUrl: "/manage-production-records",
    },
    {
      pageName: "Preview Record",
      pageUrl: `/preview-production-record/${recordId}`,
    },
        {
      pageName: "Manage process",
      pageUrl: `/manage-production-process/${recordId}`,
    },
  ];
  return (
    <div>
       <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle={"Manage All Production Process"} pageDescription="Please select the process and take action according to your need."/>
      {!productionProcess ? (
        <Spinner />
      ) : (
        <ManageAllProductionProcess apiData={productionProcess} recordId={recordId} />
      )}
    </div>
  );
};

export default ManageProductionProcess;
