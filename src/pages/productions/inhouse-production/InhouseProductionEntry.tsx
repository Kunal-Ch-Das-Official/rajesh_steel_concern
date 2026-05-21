import React, { useState } from "react";
import InhouseProductionEntryForm from "../../../components/productions/inhouse-productions/InhouseProductionEntryForm";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import { toast } from "react-toastify";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import { useNavigate, useParams } from "react-router";

const InhouseProductionEntry: React.FC = () => {
  const {
    processId,
    remainingQty,
  }: { processId?: string; remainingQty?: string } = useParams();

  const navigate = useNavigate();

  /* ---------------- Main Form ---------------- */

  const [formData, setFormData] = useState({
    typeOfWork: "",
    dateOfWork: null as Date | null,
    producedQuantity: 0,
    rejection: 0,
    totalPlayingHours: 0,
    lowProductionReason: "",
    isTeamWork: false,
  });


  /* ---------------- Labour Rows ---------------- */

  const [labourRows, setLabourRows] = useState([
    {
      id: crypto.randomUUID(),
      labourId: "",
      machineId: "",
      workingHour: 0,
    },
  ]);

  /* ---------------- Submit Handler ---------------- */

  const handleCreateNewProductionRecord = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!processId) {
      toast.error("Invalid production reference.");
      return;
    }

    if (!formData.dateOfWork) {
      toast.warn("Please select working date.");
      return;
    }

    const totalLabourHours = labourRows.reduce(
      (acc, row) => acc + Number(row.workingHour || 0),
      0,
    );

    /* ---------- Validate labour hours ---------- */

    if (!formData.isTeamWork) {
      if (totalLabourHours !== formData.totalPlayingHours) {
        toast.warn("Total labour hours must equal machine playing hours.");
        return;
      }
    }

    if (formData.producedQuantity === 0 && !formData.lowProductionReason) {
      toast.warn("Low production reason required when quantity is zero.");
      return;
    }

    /* ---------- Payload ---------- */

    const payload = {
      productionProcessId: processId,
      productionManagerId: 0,

      typeOfWork: formData.typeOfWork,
      dateOfWork: formData.dateOfWork,

      producedQuantity: formData.producedQuantity,
      rejection: formData.rejection,

      totalPlayingHours: formData.totalPlayingHours,

      isTeamWork: formData.isTeamWork,

      lowProductionReason: formData.lowProductionReason.trim() || null,

      labourDetails: labourRows.map((labour) => ({
        labourId: labour.labourId,
        machineId: labour.machineId || null,
        workingHour: labour.workingHour,
        dateOfWork: formData.dateOfWork,
      })),
    };

    try {
      const response = await apiUrl.post(
        envConfig.INHOUSE_PRODUCTION_ENTRY_URL,
        payload,
        {
          withCredentials: true,
        },
      );

      if (!response.data) {
        toast.error(
          <div>
            <strong className="text-rose-600">Failed!</strong>
            <p className="text-xs text-gray-800">
              Server returned empty response.
            </p>
          </div>,
        );
        return;
      }

      toast.success(
        <div>
          <strong className="text-green-600">Successful!</strong>
          <p className="text-xs text-gray-500">
            Production entry saved successfully.
          </p>
        </div>,
      );

      navigate(`/preview-process-breakdown/${processId}`);
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  };

  /* ---------------- Breadcrumb ---------------- */

  const pageMetaData = [
    {
      pageName: "Process preview",
      pageUrl: `/preview-process-breakdown/${processId}`,
    },
    {
      pageName: "Daily production",
      pageUrl: `/daily-production-entry/${processId}`,
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle={"Inhouse Production Entry"}
        pageDescription="Industrial logging interface with real-time validation."
      />

      <InhouseProductionEntryForm
        formData={formData}
        setFormData={setFormData}
        labourRows={labourRows}
        setLabourRows={setLabourRows}
        remainingQty={Number(remainingQty)}
        handleSubmit={handleCreateNewProductionRecord}
      />
    </main>
  );
};

export default InhouseProductionEntry;
