import { useState } from "react";
import TenderUploadForm from "../../components/tender-operations/TenderUploadForm";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import type { TypeFileItem } from "../../types/utility-types/InputTypes";
import type {
  ConsigneeDetail,
  LprDetail,
} from "../../types/component-types/TypeComponentProps";
import { loadDraft, clearDraft } from "../../helpers/local-storage/storage";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";

const UploadTender: React.FC = () => {
  const navigate = useNavigate();
  const draft = loadDraft<{
    tenderNo: string;
    tenderDate: Date | null;
    itemDescription: string;
    lprDetails: LprDetail[];
    consignees: ConsigneeDetail[];
  }>();

  const [files, setFiles] = useState<TypeFileItem[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [tenderNo, setTenderNo] = useState<string>(() => draft?.tenderNo ?? "");
  const [tenderDate, setTenderDate] = useState<Date | null>(
    () => draft?.tenderDate ?? null,
  );
  const [itemDescription, setItemDescription] = useState(
    () => draft?.itemDescription ?? "",
  );

  const [lprDetails, setLprDetails] = useState<LprDetail[]>(
    () => draft?.lprDetails ?? [],
  );

  const [consignees, setConsignees] = useState<ConsigneeDetail[]>(
    () => draft?.consignees ?? [],
  );

  const [quantityType, setQuantityType] = useState<"SET" | "NOS">("NOS");

  const pageMetaData = [
    {
      pageName: "Upload tender",
      pageUrl: "/upload-tender",
    },
  ];

  const handleTenderDocsUpload = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const formData = new FormData();

    files.forEach(({ file }) => formData.append("tender_document", file));
    formData.append("requiredItemDescription", itemDescription);
    formData.append("tenderNo", tenderNo);
    formData.append("tenderDate", tenderDate ? tenderDate.toISOString() : "");

    lprDetails.forEach((item, i) =>
      Object.entries(item).forEach(([k, v]) =>
        formData.append(`lprDetails[${i}][${k}]`, String(v)),
      ),
    );

    consignees.forEach((item, i) =>
      Object.entries(item).forEach(([k, v]) =>
        formData.append(`consignee[${i}][${k}]`, String(v)),
      ),
    );

    try {
      const response = await apiUrl.post(
        envConfig.TENDER_DOCS_UPLOAD_URL,
        formData,
        {
          withCredentials: true,
        },
      );

      if (!response.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-800">
              Something went wrong! Response were not coming. Please try again.
            </p>
          </div>,
        );
      } else {
        clearDraft();
        setFiles([]);
        setImageFile(null);
        setItemDescription("");
        setLprDetails([]);
        setConsignees([]);
        toast.success(
          <div>
            <strong className="text-green-600">{response.data.message}</strong>
            <p className="text-xs text-gray-800">{response.data.details}</p>
          </div>,
        );
        (event.target as HTMLFormElement).reset();
        navigate("/manage-tender");
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  };

  return (
    <div>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle={"Upload Upcoming Tender Documents"}
      />
      <TenderUploadForm
        files={files}
        setFiles={setFiles}
        setItemDescription={setItemDescription}
        setLprDetails={setLprDetails}
        setConsignees={setConsignees}
        itemDescription={itemDescription}
        setTenderNo={setTenderNo}
        lprDetails={lprDetails}
        consignees={consignees}
        handleSubmit={handleTenderDocsUpload}
        imageFile={imageFile}
        setImageFile={setImageFile}
        tenderDate={tenderDate}
        setTenderDate={setTenderDate}
        quantityType={quantityType}
        setQuantityType={setQuantityType}
      />
    </div>
  );
};

export default UploadTender;
