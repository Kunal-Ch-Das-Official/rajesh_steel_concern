import React, { useState } from "react";
import AddReceiptForm from "../../../components/productions/vendor-productions/AddReceiptForm";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { useNavigate, useParams } from "react-router";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";

const GoodsReceiptFromVendor: React.FC = () => {
  const navigate = useNavigate();
  const {
    productionId,
    sentId,
    processId,
    sentQty
  }: { productionId?: string; sentId?: string; processId?: string; sentQty?: string } =
    useParams();
  // --- State Management ---
  const [transportProviderName, setTransportProviderName] =
    useState<string>("");
  const [truckNumber, setTruckNumber] = useState<string>("");
  const [receivedQuantity, setReceivedQuantity] = useState<number>(0);
  const [rejectedQuantity, setRejectedQuantity] = useState<number>(0);
  const [goodsReceivedDate, setGoodsReceivedDate] = useState<Date | null>(null);
  const [remarks, setRemarks] = useState<string>("");

  const pageMetaData = [
    {
      pageName: "Receipt record",
      pageUrl: `/goods-receive-record/vendor/${productionId}`,
    },
  ];

  const handleAddReceiptRecord = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const payload = {
      receivedDate: goodsReceivedDate,
      receivedQty: Number(receivedQuantity),
      rejectedQty: Number(rejectedQuantity),
      remarks: remarks,
      truckNumber: truckNumber,
      transportProvider: transportProviderName,
    };

    try {
      const response = await apiUrl.post(
        `${envConfig.ADD_RECEIPT_FROM_VENDOR_RECORD_URL}/${productionId}/${sentId}`,
        payload,
        {
          withCredentials: true,
        },
      );

      if (!response.data) {
        throw new Error(
          "Something went wrong, API response were not coming. Please try again or contact to support.",
        );
      } else {
        const updateAchieviedQty = await apiUrl.put(
          `${envConfig.UPDATE_PROCESS_ACHIEVED_QUANTITY}/${processId}`,
          {
            achievedQty: Number(receivedQuantity),
            rejectedQty: Number(rejectedQuantity),
          },
          {
            withCredentials: true,
          },
        );

        if (!updateAchieviedQty) {
          throw new Error(
            "Something went wrong, API response were not coming. Please try again or contact to support.",
          );
        } else {
          (event.target as HTMLFormElement).reset();
          navigate(-1);
          toast.success(
            <div>
              <strong className="text-green-600">
                {response.data.message}
              </strong>
              <p className="text-xs text-gray-500">{response.data.details}</p>
            </div>,
          );
        }
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  };

  return (
    <main>
      <PrivateBreadCrumb
        staticTitle={"Manage process"}
        isHideStatic={true}
        pageMeta={pageMetaData}
        pageTitle={""}
        pageDescription=""
      />
      <AddReceiptForm
      sentQty={sentQty}
        setTransportProviderName={setTransportProviderName}
        setTruckNumber={setTruckNumber}
        setReceivedQuantity={setReceivedQuantity}
        setRejectedQuantity={setRejectedQuantity}
        goodsReceivedDate={goodsReceivedDate}
        setGoodsReceivedDate={setGoodsReceivedDate}
        setRemarks={setRemarks}
        handleSubmit={handleAddReceiptRecord}
      />
    </main>
  );
};

export default GoodsReceiptFromVendor;
