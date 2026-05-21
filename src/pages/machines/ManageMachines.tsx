import React, { useCallback, useEffect, useState } from "react";
import { MachineManagementDashboard } from "../../components/machines/MachineManagementDashboard";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import type { TypeMachines } from "../../types/api-response/TypeApiResponse";
import Spinner from "../../utils/ui/spinner/Spinner";
import { toast } from "react-toastify";
import Confirmation from "../../utils/ui/modals/Confirmation";

const ManageMachines: React.FC = () => {
  const [currentMachineId, setCurrentMachineId] = useState<string | null>(null);
  const [machines, setMachines] = useState<TypeMachines[]>([]);
  const [loading, setLoading] = useState(false);
  const [newMachineName, setNewMachineName] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const fetchMachineData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiUrl.get(envConfig.FETCH_MACHINE_DETAILS_URL, {
        withCredentials: true,
      });

      if (!response.data) {
        throw new Error("Something went wrong, api response were not coming.");
      } else {
        setMachines(response.data);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMachineData();
  }, [fetchMachineData, isModalOpen, currentMachineId]);

  const addNewMachineHandler = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      const response = await apiUrl.post(
        envConfig.ADD_NEW_MACHINE_URL,
        {
          machineName: newMachineName,
        },
        { withCredentials: true }
      );

      if (!response.data) {
        throw new Error(
          "Api response were not coming. please try again or contact to support."
        );
      } else {
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.details}</p>
          </div>
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      (event.target as HTMLFormElement).reset();
      setIsModalOpen(false);
    }
  };

  const pageMetaData = [
    {
      pageName: "Manage machines",
      pageUrl: "/manage-machines",
    },
  ];

  const handleConfirmRemove = async () => {
    try {
      if (currentMachineId) {
        const response = await apiUrl.delete(
          `${envConfig.MACHINE_REMOVE_SINGLE_TEMPORARY_URL}/${currentMachineId}`,
          {
            withCredentials: true,
          }
        );

        if (!response.data) {
          throw new Error(
            "Something went wrong, response were not coming, please try again or contact to support. "
          );
        } else {
          toast.success(
            <div>
              <strong className="text-green-600">
                {response.data.message}
              </strong>
              <p className="text-xs text-gray-500">{response.data.details}</p>
            </div>
          );
        }
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setCurrentMachineId(null);
    }
  };

  return (
    <main>
      <>
        {loading === true ? (
          <Spinner />
        ) : (
          <>
            {currentMachineId !== null ? (
              <Confirmation
                popupTitle="Really Want To Remove This?"
                popupDetails="Once you remove this from here then the machine will be temporarily removed, you can't create machine with the same name."
                mountUnmount={true}
                setMountUnmount={() => setCurrentMachineId(null)}
                confirmBtnColor="bg-rose-600 border-rose-600 border rounded-lg 
                text-white hover:text-rose-600 hover:bg-white cursor-pointer"
                confirmBtnText="Confirm"
                cancelBtnColor="bg-white border-rose-500 border rounded-lg text-rose-500 hover:text-white hover:bg-rose-500 cursor-pointer"
                cancelBtnText="Cancel"
                confirmHandler={handleConfirmRemove}
              />
            ) : (
              <>
                <PrivateBreadCrumb pageMeta={pageMetaData} pageTitle="" />
                <MachineManagementDashboard
                  data={machines}
                  addNewMachine={addNewMachineHandler}
                  setNewMachineName={setNewMachineName}
                  isModalOpen={isModalOpen}
                  setIsModalOpen={setIsModalOpen}
                  handleRemoveMachineDetails={setCurrentMachineId}
                />
              </>
            )}
          </>
        )}
      </>
    </main>
  );
};

export default ManageMachines;
