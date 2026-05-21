import React, { useState } from "react";
import RawMaterialForm from "../../components/raw-materials/RawMaterialForm";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import { toast } from "react-toastify";
import envConfig from "../../config/envConfig";
import apiUrl from "../../apis/apiUrl";
import { useNavigate } from "react-router";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

const AddNewRawMaterial: React.FC = () => {
  const navigate = useNavigate();
  const [itemName, setItemName] = useState<string>("");
  const [ratePerKg, setRatePerKg] = useState<number | undefined>(undefined);
  const [inwardCarriageCost, setInwardCarriageCost] = useState<number>(0);
  const [weightPerPcs, setWeightPerPcs] = useState<number | undefined>(
    undefined,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddRawMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      itemName,
      ratePerKg,
      weightPerPcs,
      inwardCarriageCost,
    };

    try {
      const response = await apiUrl.post(
        envConfig.RAW_MATERIAL_ADD_URL,
        payload,
        {
          withCredentials: true,
        },
      );

      if (!response) {
        throw new Error(
          "Response were not coming. Please try again or contact to support.",
        );
      } else {
        toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-500">{response.data.details}</p>
          </div>,
        );
        navigate("/manage-all-raw-materials");
      }
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageMetaData = [
    {
      pageName: "List raw material",
      pageUrl: `/list-new-raw-material`,
    },
  ];
  return (
    <main>
      <PrivateBreadCrumb
        pageTitle=""
        pageDescription=""
        pageMeta={pageMetaData}
      />
      <RawMaterialForm
        setItemName={setItemName}
        ratePerKg={ratePerKg}
        setRatePerKg={setRatePerKg}
        weightPerPcs={weightPerPcs}
        setWeightPerPcs={setWeightPerPcs}
        handleSubmit={handleAddRawMaterial}
        isSubmitting={isSubmitting}
        setInwardCarriageCost={setInwardCarriageCost}
      />
    </main>
  );
};

export default AddNewRawMaterial;
