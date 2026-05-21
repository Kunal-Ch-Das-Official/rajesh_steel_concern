import React, { useCallback, useEffect, useState } from "react";
import ActivityLogPageComponent, {
  type ProductionLog,
} from "../../../components/productions/inhouse-productions/ActivityLogComponent";
import { useParams } from "react-router";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";

const PreviewDailyProduction: React.FC = () => {
  const { processId }: { processId?: string } = useParams();
  const [dailyProductionLogs, setDailyProductionLog] = useState<
    ProductionLog[]
  >([]);

  const fetchDailyProductionLogs = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_DAILY_PRODUCTION_LOGS_URL}/${processId}`,
      );

      if (!response) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-500">
              An unexpected error occurred, Please try again.
            </p>
          </div>,
        );
      } else {
        setDailyProductionLog(response.data);
      }
    } catch (error: unknown) {
      return InternalErrorRes(error);
    }
  }, []);

  useEffect(() => {
    fetchDailyProductionLogs();
  }, [fetchDailyProductionLogs]);

  return (
    <div>
      <ActivityLogPageComponent logs={dailyProductionLogs} />
    </div>
  );
};

export default PreviewDailyProduction;
