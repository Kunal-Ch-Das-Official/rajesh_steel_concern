import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "react-toastify";
import {
  MdOutlineClosedCaptionDisabled,
  MdLocationOn,
  MdCalendarToday,
} from "react-icons/md";
import {
  LuSaveAll,
  LuFactory,
  LuTruck,
  LuClipboardCheck,
} from "react-icons/lu";

import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import Spinner from "../../../utils/ui/spinner/Spinner";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import { Modal } from "../../../utils/ui/modals";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import TransparentBtn from "../../../utils/ui/buttons/TransparentBtn";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import { LucideAlertCircle } from "lucide-react";

/* ----------------------------- TYPES ----------------------------- */

interface ProductionData {
  id: string;
  consigneeWiseProdId: string;
  stepName: string;
  stepType: "INHOUSE" | "VENDOR";
  status: string;
  plannedQuantity: number;
  startedAt: string;
  completedAt: string | null;
  expectedDaysTook: number;
  expectedDaysTookDate: string;
  maxCompletionLimit: number;
  isFinished: boolean;
  achievedQtyRel: {
    id: string;
    currentStageName: string;
    achivedQtyNos: number;
    rejectionQty: number;
    finalQtyNos: number;
  };
  inhouseProductionRel: { id: string } | null;
  vendorProductionRel?: {
    id: string;
    sent: any[];
    receipts: any[];
    vendorRef?: { fullName: string };
  } | null;
  consigneeWiseProductionRecord: {
    id: string;
    location: string;
    quantity: number;
    quantityType: string;
    deliveryDate: string;
    deliveryTimeline: number;
    state: string;
    productionRecordRel: {
      purchaseOrderRel: {
        orderingParty: string;
        PONumber: string;
      };
    };
  };
}

/* ----------------------------- COMPONENT ----------------------------- */
/* ... existing imports and types ... */

const PreviewProductionProcess: React.FC = () => {
  const { processId } = useParams<{ processId: string }>();

  const [isLoading, setIsLoading] = useState(false);
  const [bridgeId, setBridgeId] = useState<string | null>(null);
  const [stageName, setStageName] = useState("");
  const [isNewCreateStageFormOpen, setNewCreateStageFormOpen] =
    useState<boolean>(false);
  const [detailProcessData, setDetailProcessData] =
    useState<ProductionData | null>(null);

  /* ----------------------------- FETCH ----------------------------- */

  const fetchProductionProcess = useCallback(async () => {
    if (!processId) return;
    try {
      setIsLoading(true);
      const response = await apiUrl(
        `${envConfig.FETCH_PRODUCTION_PROCESS_URL}/${processId}`,
        { withCredentials: true },
      );

      if (!response?.data) throw new Error("Invalid API response");

      const data: ProductionData = response.data;
      setDetailProcessData(data);

      if (data.stepType === "INHOUSE") {
        setBridgeId(data.inhouseProductionRel?.id ?? null);
      }
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  }, [processId]);

  useEffect(() => {
    fetchProductionProcess();
  }, [fetchProductionProcess]);

  /* ----------------------------- CALCULATIONS ----------------------------- */

  // 1. Calculate Processed Quantity based on actual completion
  const totalProcessedQty = useMemo(() => {
    if (!detailProcessData) return 0;

    if (detailProcessData.stepType === "VENDOR") {
      // BUG FIX: Track completion based on what we RECEIVED back from vendor, not what we sent.
      const receipts = detailProcessData.vendorProductionRel?.receipts ?? [];
      return receipts.reduce(
        (acc: number, curr: any) => acc + Number(curr.receivedQty || 0),
        0,
      );
    } else {
      // For In-house, track against Achieved Quantity
      return Number(detailProcessData.achievedQtyRel?.achivedQtyNos || 0);
    }
  }, [detailProcessData]);

  // NEW: For Vendor UI, you might still want to know how much was SENT to show in progress bars
  const totalSentToVendor = useMemo(() => {
    if (detailProcessData?.stepType === "VENDOR") {
      const sent = detailProcessData.vendorProductionRel?.sent ?? [];
      return sent.reduce(
        (acc: number, curr: any) => acc + Number(curr.sentQty || 0),
        0,
      );
    }
    return 0;
  }, [detailProcessData]);

  // 2. Calculate Remaining Quantity (Used for In-house entries)
  const remainingQty = useMemo(() => {
    const planned = detailProcessData?.plannedQuantity ?? 0;
    const remaining = planned - totalProcessedQty;
    return remaining > 0 ? remaining : 0;
  }, [detailProcessData, totalProcessedQty]);

  /* ----------------------------- STATUS UPDATE ----------------------------- */

  const updateStatus = useCallback(async () => {
    // Only trigger if data exists and is not already finished
    if (!detailProcessData || detailProcessData.isFinished) return;

    const planned = Number(detailProcessData.plannedQuantity);
    const processed = Number(totalProcessedQty);

    // Requirement: update only when processed matches planned
    if (planned > 0 && processed >= planned) {
      try {
        const response = await apiUrl.post(
          `${envConfig.UPDATE_PROCESS_STATUS_URL}/${processId}`,
        );

        if (response) {
          toast.success("Process marked as completed automatically.");
          // Refresh data to reflect "Completed" UI
          fetchProductionProcess();
        }
      } catch (error) {
        console.error("Status update failed", error);
      }
    }
  }, [detailProcessData, totalProcessedQty, processId, fetchProductionProcess]);

  useEffect(() => {
    updateStatus();
  }, [updateStatus]);

  useEffect(() => {
    updateStatus();
  }, [updateStatus]);

  /* ----------------------------- LOGIC ----------------------------- */

  const handleCreateNewInhouseStage = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!bridgeId) {
      toast.error("Inhouse production reference not found");
      return;
    }
    if (!stageName.trim()) {
      toast.error("Stage name is required");
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiUrl.post(
        `${envConfig.CREATE_NEW_INHOUSE_PRODUCTION_STAGE_URL}/${bridgeId}`,
        { stageName: stageName.trim() },
        { withCredentials: true },
      );
      toast.success(response?.data?.message || "Stage created successfully");
      fetchProductionProcess();
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setStageName("");
      setIsLoading(false);
      setNewCreateStageFormOpen(false);
    }
  };

  const formatDate = (date: string | null) =>
    date
      ? new Date(date).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "N/A";

  const pageMetaData = useMemo(
    () => [
      {
        pageName: "Process Breakdown",
        pageUrl: `/preview-process-breakdown/${processId}`,
      },
    ],
    [processId],
  );

  const today = new Date();
  const deliveryDate = new Date(
    detailProcessData?.expectedDaysTookDate || new Date(),
  );

  const diffTime = deliveryDate.getTime() - today.getTime(); // milliseconds
  const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return (
    <>
      {isLoading && <Spinner />}

      <Modal
        isOpen={isNewCreateStageFormOpen}
        onClose={() => setNewCreateStageFormOpen(false)}
        className="max-w-xl"
      >
        <form onSubmit={handleCreateNewInhouseStage} className="p-6">
          <h3 className="text-lg font-bold mb-4">Add Next Production Stage</h3>
          <TextInput
            inputLabel="Stage Name"
            defaultText=""
            textValue={setStageName}
            placeHolderText="e.g. Quality Check"
            isRequired={true}
            fieldId="next_stage_name"
          />
          <div className="flex justify-end gap-3 mt-6">
            <TransparentBtn
              btnType="button"
              handleBtnClick={() => setNewCreateStageFormOpen(false)}
              btnText="Cancel"
              iconsLogo={<MdOutlineClosedCaptionDisabled />}
            />
            <ThemeBtn
              btnType="submit"
              btnText="Create Stage"
              iconsLogo={<LuSaveAll />}
            />
          </div>
        </form>
      </Modal>

      <PrivateBreadCrumb
        staticTitle="Manage Processes"
        isHideStatic
        pageMeta={pageMetaData}
        pageTitle={`${detailProcessData?.stepName || "Production"} Breakdown`}
        pageDescription={`PO ${detailProcessData?.consigneeWiseProductionRecord?.productionRecordRel?.purchaseOrderRel?.PONumber || ""}`}
      />

      <main className="container mx-auto pb-10 px-4">
        {!detailProcessData ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: PO & Consignee Details */}
            <div className="lg:col-span-1 space-y-6">
              <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">
                  Order Context
                </h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-500">Ordering Party</p>
                    <p className="font-semibold text-slate-800">
                      {
                        detailProcessData.consigneeWiseProductionRecord
                          .productionRecordRel.purchaseOrderRel.orderingParty
                      }
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <MdLocationOn className="text-red-500" />
                    <div>
                      <p className="text-xs text-slate-500">
                        Delivery Location
                      </p>
                      <p className="font-semibold">
                        {
                          detailProcessData.consigneeWiseProductionRecord
                            .location
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MdCalendarToday className="text-blue-500" />
                    <div>
                      <p className="text-xs text-slate-500">Target Delivery</p>
                      <p className="font-semibold">
                        {formatDate(
                          detailProcessData.consigneeWiseProductionRecord
                            .deliveryDate,
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-blue-600 p-6 rounded-xl text-white shadow-md">
                <p className="text-blue-100 text-xs font-bold uppercase mb-2">
                  Total Planned Qty
                </p>
                <h3 className="text-3xl font-black">
                  {detailProcessData.consigneeWiseProductionRecord.quantity}{" "}
                  <span className="text-lg font-normal">
                    {
                      detailProcessData.consigneeWiseProductionRecord
                        .quantityType
                    }
                  </span>
                </h3>
                <p className="text-blue-200 text-sm mt-1">
                  Status:{" "}
                  {detailProcessData.isFinished === true
                    ? "(Completed)"
                    : "(In Process)"}
                </p>
              </section>
            </div>

            {/* Right Column: Process Performance */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {detailProcessData.stepType === "INHOUSE" ? (
                      <LuFactory className="text-orange-500" />
                    ) : (
                      <LuTruck className="text-purple-500" />
                    )}
                    <span className="font-bold text-slate-700">
                      {detailProcessData.stepName}
                    </span>
                    <span className="text-xs bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-500 font-mono">
                      {detailProcessData.stepType}
                    </span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      detailProcessData.status === "IN_PROGRESS"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {detailProcessData.status.replace("_", " ")}
                  </span>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Qty Breakdown */}
                  <div className="md:col-span-2 grid grid-cols-3 gap-4">
                    <div className="bg-slate-50 p-4 rounded-lg text-center">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">
                        Planned
                      </p>
                      <p className="text-xl font-bold">
                        {detailProcessData.plannedQuantity}
                      </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center border border-green-100">
                      <p className="text-[10px] text-green-600 uppercase font-bold mb-1">
                        Achieved
                      </p>
                      <p className="text-xl font-bold text-green-700">
                        {detailProcessData.achievedQtyRel.achivedQtyNos}
                      </p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg text-center border border-red-100">
                      <p className="text-[10px] text-red-600 uppercase font-bold mb-1">
                        Rejected
                      </p>
                      <p className="text-xl font-bold text-red-700">
                        {detailProcessData.achievedQtyRel.rejectionQty}
                      </p>
                    </div>
                  </div>

                  {detailProcessData.stepType === "INHOUSE" ? (
                    <div className="flex flex-col justify-center border-l border-slate-100 pl-6">
                      <p className="text-xs text-slate-500 mb-1 font-bold">
                        NET YIELD
                      </p>
                      <p className="text-3xl font-black text-slate-800">
                        {detailProcessData.achievedQtyRel.finalQtyNos}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-center border-l border-slate-100 pl-6">
                      <p className="text-xs text-slate-500 mb-1 font-bold">
                        Total Sent
                      </p>
                      <p className="text-3xl font-black text-slate-800">
                        {totalSentToVendor}
                      </p>
                    </div>
                  )}
                </div>

                {/* Timeline and Actions */}
                <div className="p-6 pt-0 flex flex-wrap gap-4 items-center justify-between">
                  <div className="flex gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <LuClipboardCheck className="text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">
                          Started
                        </p>
                        <p className="font-medium">
                          {formatDate(detailProcessData.startedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <LucideAlertCircle className="text-slate-400" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">
                          Deadline
                        </p>
                        <p className="font-medium text-red-600">
                          {formatDate(detailProcessData.expectedDaysTookDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {detailProcessData.stepType === "INHOUSE" ? (
                    detailProcessData.isFinished === true ? (
                      <>
                        <button
                          className="text-blue-600 font-semibold text-sm hover:underline"
                          onClick={() => setNewCreateStageFormOpen(true)}
                        >
                          Next Step
                        </button>
                        <Link
                          to={`/daily-logs/${detailProcessData.id}`}
                          className="text-slate-600 font-semibold text-sm hover:underline"
                        >
                          View Logs
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          to={`/daily-logs/${detailProcessData.id}`}
                          className="text-slate-600 font-semibold text-sm hover:underline"
                        >
                          View Logs
                        </Link>
                        <Link
                          to={`/daily-production-entry/${detailProcessData.id}/${remainingQty}`}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
                        >
                          Daily Entry
                        </Link>
                      </>
                    )
                  ) : (
                    <>
                    {
                      detailProcessData.plannedQuantity === totalSentToVendor ? null :
                       <Link
                        to={`/goods-send-record/vendor/${processId}/${detailProcessData?.plannedQuantity}/${days}`}
                        className="text-blue-600 font-semibold text-sm hover:underline"
                      >
                        Assign Vendor
                      </Link>
                    }
                     
                      <Link
                        to={`/preview-vendor-production-dashboard/${detailProcessData.vendorProductionRel?.id}`}
                        className="text-slate-600 font-semibold text-sm hover:underline"
                      >
                        Preview
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default PreviewProductionProcess;
