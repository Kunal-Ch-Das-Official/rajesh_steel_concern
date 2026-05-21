import React, { useEffect, useState } from "react";
import type { TypeTenderTabulation } from "../../types/api-response/TypeApiResponse";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { useParams } from "react-router";
import { toast } from "react-toastify";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import TenderPreview from "../../components/tender-operations/TenderPreview";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import Spinner from "../../utils/ui/spinner/Spinner";

const PreviewTenderPage: React.FC = () => {
  const { tenderId } = useParams<{ tenderId?: string }>();

  const [tabulation, setTabulation] = useState<TypeTenderTabulation | null>(
    null
  );
  useEffect(() => {
    const fetchTenderTabulation = async () => {
      try {
        const response = await apiUrl.get(
          `${envConfig.FETCH_TENDER_DOCS_URL}/${tenderId}`,
          {
            withCredentials: true,
          }
        );

        if (!response.data) {
          toast.error(
            <div>
              <strong className="text-rose-600">Failed!</strong>
              <p className="text-xs text-gray-500">
                An unexpected error occurred, Please try again else contact
                support team.
              </p>
            </div>
          );
        } else {
          setTabulation(response.data);
        }
      } catch (error: unknown) {
        InternalErrorRes(error);
      }
    };

    fetchTenderTabulation();
  }, [tenderId]);
  const pageMetaData = [
    {
      pageName: "Manage tender",
      pageUrl: "/manage-tender",
    },
    {
      pageName: "Overview",
      pageUrl: `/preview-tender/${tenderId}`,
    },
  ];
  return (
    <div>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle={""}
      />

      {!tabulation ? <Spinner /> : <TenderPreview data={tabulation} />}
    </div>
  );
};

export default PreviewTenderPage;
