import React, { useCallback, useEffect, useState } from "react";
import WorkerAnalytics, {
  type WorkerRecord,
} from "../../analytics/worker/WorkerAnalytics";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";
import Spinner from "../../utils/ui/spinner/Spinner";

const WorkForceAnalytics: React.FC = () => {
  const [labourWorks, setLabourWorks] = useState<WorkerRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchAllLabourWorks = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await apiUrl.get(envConfig.FETCH_LABOUR_JOB_WORK_URL, {
        withCredentials: true,
      });

      if (!response.data) {
        return toast.error(
          <div>
            <strong className="text-rose-600">Response not coming!</strong>
            <p className="text-xs text-gray-800">
              Something went wrong, Please try again later.
            </p>
          </div>,
        );
      } else {
        setLabourWorks(response.data);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllLabourWorks();
  }, [fetchAllLabourWorks]);


  return (
    <main>
      {isLoading === true ? (
        <Spinner />
      ) : (
        <WorkerAnalytics data={labourWorks} />
      )}
    </main>
  );
};

export default WorkForceAnalytics;
