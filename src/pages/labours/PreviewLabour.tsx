import React, { useCallback, useEffect, useState } from "react";
import LabourDashboard, {
  type LabourData,
} from "../../components/labour-management/labour-payment/LabourDashBoard";
import Spinner from "../../utils/ui/spinner/Spinner";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { useParams } from "react-router";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const PreviewLabour: React.FC = () => {
  const { labourId }: { labourId?: string } = useParams();
  const [labourData, setLabourData] = useState<LabourData | null>(null);

  const fetchLabourDetails = useCallback(async () => {
    if (!labourId) return;
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_LABOURS_URL}/${labourId}`,
        {
          withCredentials: true,
        },
      );

      if (!response) {
        throw new Error("Something went wrong, Response were not coming.");
      } else {
        setLabourData(response.data);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  }, [labourId]);

  useEffect(() => {
    fetchLabourDetails();
  }, [fetchLabourDetails]);

  const pageMetaData = [
    {
      pageName: "Manage Labours",
      pageUrl: "/manage-labour",
    },
    {
      pageName: "Preview stocks",
      pageUrl: `/preview-labour/${labourId}`,
    },
  ];

  return (
    <div>
      <PrivateBreadCrumb
        pageTitle="Preview Labour"
        pageDescription="Review assigned raw materials before starting production"
        isHideStatic
        staticTitle="Back"
        pageMeta={pageMetaData}
      />
      {!labourData ? <Spinner /> : <LabourDashboard data={labourData} />}
    </div>
  );
};

export default PreviewLabour;
