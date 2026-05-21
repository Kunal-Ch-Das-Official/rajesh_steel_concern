import React, { useState } from "react";
import { useNavigate, useParams } from "react-router";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import GoodsSentRecordForm from "../../../components/productions/vendor-productions/GoodsSentRecordForm";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import { toast } from "react-toastify";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";

const GoodsSentToVendorRecord: React.FC = () => {
  const {
    processId,
    plannedQty,
    maxLimit,
  }: { processId?: string; plannedQty?: string; maxLimit?: string } =
    useParams();
  const navigate = useNavigate();

  const [transportProvider, setTransportProvider] = useState("");
  const [truckNumber, setTruckNumber] = useState("");
  const [remarks, setRemarks] = useState("");
  const [vendorId, setVendorId] = useState<string>("");
  const [quantitySent, setQuantitySent] = useState<number>(0);
  const [rate, setRate] = useState<number>(0);
  const [expectedDays, setExpectedDays] = useState<number>(0);
  const [sendedAt, setSendedAt] = useState<Date | null>(null);

  const pageMetaData = [
    {
      pageName: "Vendor console",
      pageUrl: `/preview-process-breakdown/${processId}`,
    },
    {
      pageName: "supply record",
      pageUrl: `/goods-send-record/vendor/${processId}`,
    },
  ];

  const handleCreateSentGoodsRecord = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const payload = {
      vendorId,
      quantitySent,
      sentDate: sendedAt,
      rate,
      remarks,
      expectedDays,
      transportProvider,
      truckNumber,
    };
    try {
      const response = await apiUrl.post(
        `${envConfig.CREATE_GOODS_SENT_VENDOR_RECORD_URL}/${processId}`,
        payload,
        {
          withCredentials: true,
        },
      );

      if (!response.data) {
        throw new Error(
          "Something went wrong, API response were not coming. please try again or contact to support.",
        );
      } else {
        navigate(`/preview-process-breakdown/${processId}`);
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.message}</p>
          </div>,
        );
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  };

  return (
    <main>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle={"Goods Sent to vendor Entry"}
      />

      <GoodsSentRecordForm
        plannedQty={plannedQty}
        maxLimit={maxLimit}
        setVendorId={setVendorId}
        setQuantitySent={setQuantitySent}
        setRate={setRate}
        setExpectedDays={setExpectedDays}
        handleOnSubmit={handleCreateSentGoodsRecord}
        sentDate={sendedAt}
        setSentDate={setSendedAt}
        setRemarks={setRemarks}
        setTransportProvider={setTransportProvider}
        setTruckNumber={setTruckNumber}
      />
    </main>
  );
};

export default GoodsSentToVendorRecord;
