import React, { useState } from "react";
import LabourJobEntryForm from "../../components/labour-management/LabourJobEntryForm";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import { toast } from "react-toastify";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import Spinner from "../../utils/ui/spinner/Spinner";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const GenericLabourJobEntry: React.FC = () => {
  const [labourId, setLabourId] = useState<string>("");
  const [taskType, setTaskType] = useState<string>("");
  const [workingHour, setWorkingHour] = useState<number>(0);
  const [dateOfWork, setDateOfWork] = useState<Date | null>(null);
  const [isLoading, setIsloading] = useState<boolean>(false);

  const handleClearForm = () => {
    setLabourId("");
    setTaskType("");
    setWorkingHour(0);
    setDateOfWork(null);
  };

  const handleAddLabourJobEntry = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!labourId || !taskType || !workingHour || !dateOfWork) {
      toast.warn(
        <div className="p-1">
          <strong className="text-amber-700 block mb-1">
            All Fields Required
          </strong>
          <p className="text-xs text-slate-600 mb-3">
            All fields are required to proceed. Please check the details and try
            again.
          </p>
        </div>,
      );

      return;
    }

    try {
      setIsloading(true);
      const payload = { labourId, taskType, workingHour, dateOfWork };

      const response = await apiUrl.post(
        envConfig.GENERIC_LABOUR_JOB_ENTRY_URL,
        payload,
        {
          withCredentials: true,
        },
      );

      if (!response) {
        toast.error(
          <div>
            <strong className="text-rose-600">Something went wrong!</strong>
            <p className="text-xs text-gray-500">
              An unexpected error occurred. Response were not coming.
            </p>
          </div>,
        );
      } else {
        (event.target as HTMLFormElement).reset();
        setDateOfWork(null);
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.message}</p>
          </div>,
        );
      }
    } catch (error: unknown) {
      return InternalErrorRes(error);
    } finally {
      setIsloading(false);
    }
  };

  const pageMetaData = [
    {
      pageName: "General Labour Work",
      pageUrl: "/labour-job-entry",
    },
  ];

  return (
    <div>
      <PrivateBreadCrumb
        pageTitle="Entry General Labour Works"
        pageDescription="Review assigned raw materials before starting production"
        pageMeta={pageMetaData}
      />

      {isLoading === true ? (
        <Spinner />
      ) : (
        <LabourJobEntryForm
          labourId={labourId}
          setLabourId={setLabourId}
          setWorkingHour={setWorkingHour}
          dateOfWork={dateOfWork}
          setDateOfWork={setDateOfWork}
          setTaskType={setTaskType}
          handleSubmit={handleAddLabourJobEntry}
          handleClearForm={handleClearForm}
        />
      )}
    </div>
  );
};

export default GenericLabourJobEntry;
