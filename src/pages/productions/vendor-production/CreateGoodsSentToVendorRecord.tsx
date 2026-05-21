import React, { useState } from "react";
import GoodsSentRecordForm from "../../../components/productions/vendor-productions/GoodsSentRecordForm";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { toast } from "react-toastify";
import { useParams } from "react-router-dom"; // Use this if processId comes from URL

const CreateGoodsSentToVendorRecord: React.FC = () => {
  // Get processId from URL if available, otherwise use state
  const { processId: paramProcessId } = useParams(); 
  const [vendorId, setVendorId] = useState<string>("");
  const [quantitySent, setQuantitySent] = useState<number>(0);
  const [rate, setRate] = useState<number>(0);
  const [expectedDays, setExpectedDays] = useState<number>(0);
  const [sendedAt, setSendedAt] = useState<Date | null>(null);
  const [remarks, setRemarks] = useState<string>("");
  const [transportProvider, setTransportProvider] = useState<string>("");
  const [truckNumber, setTruckNumber] = useState<string>("");

  const pageMetaData = [
    {
      pageName: "vendor production",
      pageUrl: "/goods-send-record/vendor",
    },
  ];

  const handleCreateSentGoodsRecord = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    // The Controller expects these specific keys in the body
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
      // The controller uses req.params for processId
      const response = await apiUrl.post(
        `${envConfig.CREATE_GOODS_SENT_VENDOR_RECORD_URL}/${paramProcessId}`,
        payload,
        { withCredentials: true }
      );

      toast.success(
        <div>
          <strong className="text-green-600">Successful!</strong>
          <p className="text-xs text-gray-500">{response.data.message}</p>
        </div>
      );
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
        plannedQty={"--"} // Pass actual values from an API call if needed
        maxLimit={"--"}
        setVendorId={setVendorId}
        setQuantitySent={setQuantitySent}
        setRate={setRate}
        setExpectedDays={setExpectedDays}
        sentDate={sendedAt}
        setSentDate={setSendedAt}
        setRemarks={setRemarks}
        setTransportProvider={setTransportProvider}
        setTruckNumber={setTruckNumber}
        handleOnSubmit={handleCreateSentGoodsRecord}
      />
    </main>
  );
};

export default CreateGoodsSentToVendorRecord;