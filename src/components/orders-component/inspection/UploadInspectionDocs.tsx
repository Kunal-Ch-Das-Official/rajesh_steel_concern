import React, { useState, useCallback, useEffect } from "react";
import { useParams } from "react-router";
import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import {
  FileText,
  User,
  MapPin,
  ShieldCheck,
  Package,
  UploadCloud,
  ExternalLink,
  X,
  History,
  FileCheck,
  Calendar,
  Hash,
  AlertCircle,
  Activity,
  CheckCircle2,
  Clock,
} from "lucide-react";
import Spinner from "../../../utils/ui/spinner/Spinner";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import { toast } from "react-toastify";
import type { TypeInspectionCallData } from "../../../types/api-response/TypeApiResponse";

const UploadInspectionDocs: React.FC = () => {
  const { callId, orderId } = useParams<{ callId: string; orderId: string }>();
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [inspectionDetails, setInspectionDetails] =
    useState<TypeInspectionCallData | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{ file: File; docName: string }>
  >([]);

  const fetchInspectionDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await apiUrl.get(
        `${envConfig.FETCH_INSPECTION_DETAILS_URL}?callId=${callId}`,
        { withCredentials: true },
      );
      if (response.data) setInspectionDetails(response.data);
    } catch (error: unknown) {
      InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  }, [callId]);

  useEffect(() => {
    fetchInspectionDetails();
  }, [fetchInspectionDetails]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map((file) => ({
        file,
        docName: "Inspection Report",
      }));
      setUploadedFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleSubmit = async () => {
    if (uploadedFiles.length === 0)
      return toast.error("Please select files first");

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      const activeProcessId = inspectionDetails?.inspectionProcess[0]?.id;

      if (!activeProcessId)
        throw new Error("No active inspection process found");

      uploadedFiles.forEach((item) => {
        formData.append("inspection_requirements", item.file);
        formData.append("documentNames", item.docName);
      });

      await apiUrl.post(
        `${envConfig.UPLOAD_INSPECTION_DOCUMENTS_URL}/${activeProcessId}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        },
      );

      toast.success("Documents uploaded successfully!");
      setUploadedFiles([]);
      fetchInspectionDetails();
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr: string | Date | null) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (isLoading) return <Spinner />;
  if (!inspectionDetails)
    return <div className="p-10 text-center">Data not available</div>;

  const activeProcess = inspectionDetails.inspectionProcess[0];
  const existingDocs = activeProcess?.inspectionDocuments ?? [];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PrivateBreadCrumb
        pageTitle="Inspection Documents"
        pageDescription="Upload and manage technical inspection reports"
        isHideStatic
        pageMeta={[
          {
            pageName: "Preview Order",
            pageUrl: `/preview-purchase-order/${orderId}`,
          },
          {
            pageName: "Manage Inspection",
            pageUrl: `/inspection-documents/${callId}`,
          },
        ]}
      />

      <main className="max-w-7xl mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-8 space-y-8">
            {/* 1. UPLOAD SECTION */}
            <section className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
              <header className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Submit New Reports
                  </h2>
                  <p className="text-sm text-slate-500">
                    Attach files to Process ID:{" "}
                    <span className="font-mono text-blue-600">
                      {activeProcess.id.slice(-8)}
                    </span>
                  </p>
                </div>
                <UploadCloud className="text-blue-500" size={28} />
              </header>

              <div
                className={`relative border-2 border-dashed rounded-3xl p-10 transition-all text-center mb-6
                ${isDragging ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-slate-50/50 hover:bg-slate-50"}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
              >
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <FileText size={24} />
                </div>
                <p className="font-bold text-slate-700">
                  Drop files here or click to browse
                </p>
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>

              {uploadedFiles.length > 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {uploadedFiles.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-300 shadow relative group"
                      >
                        <button
                          onClick={() =>
                            setUploadedFiles((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          className="absolute top-2 right-2 text-slate-400 hover:text-red-500"
                        >
                          <X size={16} />
                        </button>
                        <p className="text-xs font-bold text-slate-700 truncate mb-8">
                          {item.file.name}
                        </p>
                        <select
                          className="w-full text-[11px] font-bold py-2 rounded-lg border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 text-gray-600"
                          value={item.docName}
                          onChange={(e) => {
                            const updated = [...uploadedFiles];
                            updated[idx].docName = e.target.value;
                            setUploadedFiles(updated);
                          }}
                        >
                          <option value="Inspection Report">
                            Inspection Report
                          </option>
                          <option value="Quality Certificate">
                            Quality Certificate
                          </option>
                          <option value="Photographic Evidence">
                            Evidence
                          </option>
                        </select>
                      </div>
                    ))}
                  </div>
                  <button
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl
                     font-semibold text-sm hover:bg-blue-700 shadow-lg
                      shadow-blue-100 disabled:opacity-50 transition-all active:scale-95"
                  >
                    {isSubmitting
                      ? "UPLOADING..."
                      : "UPLOAD & SAVE TO DATABASE"}
                  </button>
                </div>
              )}
            </section>

            {/* 2. HISTORY SECTION */}
            <section className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
              <header className="mb-6 flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <History size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">
                  Process Documents
                </h2>
              </header>

              {existingDocs.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {existingDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-500 group-hover:border-indigo-200">
                          <FileCheck size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-700">
                            {doc.documentName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            Uploaded on {formatDate(doc.createdAt)}
                          </p>
                        </div>
                      </div>
                      <a
                        href={doc.accessUrl || "#"}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 bg-white rounded-lg border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all"
                      >
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50/50 rounded-4xl border-2 border-dashed border-slate-100">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm text-slate-300">
                    <FileText size={20} />
                  </div>
                  <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">
                    No Documents Found
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN: SIDEBAR */}
          <div className="lg:col-span-4 space-y-6">
            {/* PO DETAILS CARD */}
            <aside className="bg-white rounded-[2.5rem] border border-slate-200 p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Purchase Order
                  </span>
                  <h3 className="text-lg font-bold text-slate-800">
                    {inspectionDetails.purchaseOrderRel.PONumber}
                  </h3>
                </div>
                <Hash size={20} className="text-slate-300" />
              </div>

              <div className="space-y-4">
                <DetailItem
                  icon={<User size={16} />}
                  label="Ordering Party"
                  value={inspectionDetails.purchaseOrderRel.orderingParty}
                />
                <DetailItem
                  icon={<MapPin size={16} />}
                  label="Zone"
                  value={inspectionDetails.purchaseOrderRel.zone}
                />
                <DetailItem
                  icon={<ShieldCheck size={16} />}
                  label="Agency"
                  value={inspectionDetails.purchaseOrderRel.inspectionAgency}
                />
                <DetailItem
                  icon={<Package size={16} />}
                  label="Total Quantity"
                  value={`${inspectionDetails.purchaseOrderRel.orderQuantity} Units`}
                />
                <DetailItem
                  icon={<Calendar size={16} />}
                  label="PO Date"
                  value={formatDate(inspectionDetails.purchaseOrderRel.PODate)}
                />
                <DetailItem
                  icon={<Clock size={16} />}
                  label="Delivery Schedule"
                  value={formatDate(
                    inspectionDetails.purchaseOrderRel.deliveryDate,
                  )}
                />
              </div>
            </aside>

            {/* INSPECTION PROCESS INFO CARD */}
            <aside className="bg-linear-to-br from-blue-400 to-indigo-500 rounded-[2.5rem] p-6 text-white shadow-xl shadow-indigo-100">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-100">
                    Process Status
                  </span>
                  <h3 className="text-lg font-bold">Execution Info</h3>
                </div>
                <Activity size={20} className="text-indigo-300" />
              </div>

              <div className="space-y-4 bg-indigo-700/30 p-4 rounded-2xl border border-white/10">
                <div className="flex justify-between items-center">
                  <span className="text-xs  font-bold text-indigo-200">
                    Inspection Date
                  </span>
                  <span className="text-xs font-bold">
                    {formatDate(activeProcess.inspectionDate)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs  font-bold text-indigo-200">
                    Call Type
                  </span>
                  <span className="text-xs font-bold">
                    {inspectionDetails.callType.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs  font-bold text-indigo-200">
                    Current Status
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-black ${activeProcess.inspectionStatus === "COMPLETED" ? "bg-green-400 text-green-900" : "bg-amber-400 text-amber-900"}`}
                  >
                    {activeProcess.inspectionStatus}
                  </span>
                </div>
              </div>

              {activeProcess.rejectionReason && (
                <div className="mt-4 p-3 bg-red-500/20 border border-red-400/30 rounded-xl flex gap-3 items-start">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-red-200 mb-2">
                      Rejection Reason
                    </p>
                    <p className="text-[11px] font-medium leading-tight text-rose-900">
                      {activeProcess.rejectionReason}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-between items-center pt-4 border-t border-white/10">
                <div>
                  <p className="text-[9px] font-bold text-indigo-200 uppercase">
                    Result
                  </p>
                  <p className="text-sm font-black">
                    {activeProcess.inspectionResultStatus.replace(/_/g, " ")}
                  </p>
                </div>
                <CheckCircle2
                  size={24}
                  className={
                    activeProcess.inspectionResultStatus === "PASS"
                      ? "text-green-400"
                      : "text-white/20"
                  }
                />
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- Reusable Detail Component ---
const DetailItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) => (
  <div className="flex items-start gap-3">
    <div className="mt-1 text-slate-300">{icon}</div>
    <div>
      <p className="text-[9px] font-bold text-slate-400 leading-none mb-1">
        {label}
      </p>
      <p className="text-xs font-bold text-slate-700 leading-tight">{value}</p>
    </div>
  </div>
);

export default UploadInspectionDocs;
