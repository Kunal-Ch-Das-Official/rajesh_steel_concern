import React, { useCallback, useEffect, useState } from "react";
import LabourDataEditForm from "../../components/labour-management/LabourDataEditForm";
import { useNavigate, useParams } from "react-router";
import { type TypeLabour } from "../../types/api-response/TypeApiResponse";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import Spinner from "../../utils/ui/spinner/Spinner";
import { toast } from "react-toastify";

const UpdateLabour: React.FC = () => {
  const { labourId } = useParams();
  const navigate = useNavigate();

  const [existingLabour, setExistingLabour] = useState<TypeLabour | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(true);

  const [labourName, setLabourName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dailyWage, setDailyWage] = useState(0);
  const [isFixedWage, setIsFixedWage] = useState(false);

  const fetchLabourDetails = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_LABOURS_URL}/${labourId}`,
        { withCredentials: true }
      );

      setExistingLabour(response.data);
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [labourId]);

  useEffect(() => {
    const run = async () => {
      await fetchLabourDetails();
    };
    run();
  }, [fetchLabourDetails]);

  /* --------------------------- CLOSE HANDLER --------------------------- */
  useEffect(() => {
    if (!isEditModalOpen) navigate(-1);
  }, [isEditModalOpen, navigate]);

  const handleUpdateLabourDetails = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      const response = await apiUrl.patch(
        `${envConfig.UPDATE_LABOUR_DETAILS_URL}/${labourId}`,
        {
          labourName,
          phoneNumber,
          isFixedWage: isFixedWage,
          dailyWage: String(dailyWage),
        },
        { withCredentials: true }
      );

      toast.success(
        <div>
          <strong className="text-green-600">{response.data.message}</strong>
          <p className="text-xs text-gray-500">{response.data.details}</p>
        </div>
      );

      setIsEditModalOpen(false);
    } catch (error) {
      InternalErrorRes(error);
    }
  };

  if (!existingLabour) return <Spinner />;

  return (
    <LabourDataEditForm
      defaultLabourName={existingLabour.labourName}
      defaultPhoneNumber={existingLabour.phoneNumber}
      defaultWage={Number(existingLabour.dailyWage)}
      defaultFixWageStatus={existingLabour.isFixedWage}
      isLabourEditModalOpen={isEditModalOpen}
      isEditFixedWage={isFixedWage}
      onClose={() => setIsEditModalOpen(false)}
      setEditLabourName={setLabourName}
      setEditPhoneNumber={setPhoneNumber}
      setEditDailyWage={setDailyWage}
      setEditIsFixedWage={setIsFixedWage}
      handleUpdateLabourDetails={handleUpdateLabourDetails}
    />
  );
};

export default UpdateLabour;
