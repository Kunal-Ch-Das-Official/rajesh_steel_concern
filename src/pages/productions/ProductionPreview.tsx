import React, { useCallback, useEffect, useState } from "react";
import PreviewProductionRecordComp from "../../components/productions/PreviewProductionRecordComp";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { useParams } from "react-router";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import Spinner from "../../utils/ui/spinner/Spinner";
import type { TypeProductionRecordDetailsResponse } from "../../types/api-response/TypeApiResponse";

const ProductionPreview: React.FC = () => {
  const { recordId }: { recordId?: string | null } = useParams();
  const [productionRecord, setProductionRecord] =
    useState<TypeProductionRecordDetailsResponse | null>(null);

  const fetchProductionRecord = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_SPECIFIC_PRODUCTION_RECORD_URL}/${recordId}`,
        { withCredentials: true },
      );

      if (!response.data) {
        throw new Error("API response error. Please try again.");
      } else {
        setProductionRecord(response.data.data);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  }, [recordId]);

  useEffect(() => {
    fetchProductionRecord();
  }, [fetchProductionRecord]);

  const pageMetaData = [
    { pageName: "Production records", pageUrl: "/manage-production-records" },
    {
      pageName: "Preview Record",
      pageUrl: `/preview-production-record/${recordId}`,
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="" />
      {productionRecord === null ? (
        <Spinner />
      ) : (
        <PreviewProductionRecordComp data={productionRecord} />
      )}
    </main>
  );
};

export default ProductionPreview;
