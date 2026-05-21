import React, { useState } from "react";
import { ClipboardCheck, FileUp, X, Info } from "lucide-react";
import FilePreviewInput from "../../utils/ui/form-utils/file-input/FilePreviewInput";
import type { TypeFileItem } from "../../types/utility-types/InputTypes";
import DatePickerInput from "../../utils/ui/form-utils/inputs/DatePickerInput";
import { Link, useNavigate, useParams } from "react-router";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import { toast } from "react-toastify";
import Spinner from "../../utils/ui/spinner/Spinner";

const InspectionCall: React.FC = () => {
  const navigate = useNavigate();
  const { purchaseOrderId }: { purchaseOrderId?: string } = useParams();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [files, setFiles] = useState<TypeFileItem[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [inspectionDate, setInspectionDate] = useState<Date | null>(null);
  const [callReleaseDate, setCallReleaseDate] = useState<Date | null>(null);

  const handleUploadInspectionCall = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const inspectionFormData = new FormData();

      inspectionFormData.append("inspectionDate", String(inspectionDate));
      inspectionFormData.append("callReleaseDate", String(callReleaseDate));
      files.forEach(({ file }) =>
        inspectionFormData.append("inspection_call_docs", file),
      );

      const response = await apiUrl.post(
        `${envConfig.RELEASE_INSPECTION_CALL_URL}/${purchaseOrderId}`,
        inspectionFormData,
        {
          withCredentials: true,
        },
      );

      if (!response) {
        throw new Error(
          "Something went wrong, response were not coming. Try again or contact to support.",
        );
      } else {
        setFiles([]);
        (event.target as HTMLFormElement).reset();
        navigate("/manage-purchase-orders");
        toast.success(
          <div>
            <strong className="text-green-600">Successful!</strong>
            <p className="text-xs text-gray-500">{response.data.message}</p>
          </div>,
        );
      }
    } catch (error: unknown) {
      return InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading ? (
        <Spinner />
      ) : (
        <main className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <form
            onSubmit={handleUploadInspectionCall}
            className="relative w-full max-w-2xl max-h-[92vh] overflow-hidden bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 flex flex-col transition-all"
          >
            {/* Header: Clean & Fixed */}
            <header className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-white/50 backdrop-blur-sm sticky top-0 z-20">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 flex items-center justify-center bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200 text-white">
                  <ClipboardCheck size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
                    Inspection Call
                  </h2>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">
                    New Entry Form
                  </p>
                </div>
              </div>
              <Link
                to={"/manage-purchase-orders"}
                className="p-2 hover:bg-rose-50 hover:text-rose-500 rounded-full transition-all text-slate-400 bg-slate-50"
              >
                <X size={20} />
              </Link>
            </header>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
              {/* Section 1: Core Details Group */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex-1 min-w-60">
                  <DatePickerInput
                    inputLabel="Call Released At"
                    fieldId="callReleaseDate"
                    isRequired
                    value={callReleaseDate}
                    onChange={setCallReleaseDate}
                  />
                </div>

                <div className="space-y-2">
                  <div className="h-[52px]">
                    {" "}
                    {/* Match height with Calendar */}
                    <DatePickerInput
                      inputLabel="Inspection Date"
                      fieldId="inspectionDate"
                      isRequired
                      value={inspectionDate}
                      onChange={setInspectionDate}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Attachment Group */}
              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <label className="flex items-center gap-2 text-[13px] font-bold text-slate-700 uppercase tracking-wider">
                    <FileUp size={16} className="text-indigo-500" />
                    Evidence & Documents
                  </label>
                  <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    PDF, JPG up to 10MB
                  </span>
                </div>

                <div className="group relative p-6 bg-slate-50/50 rounded-4xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all">
                  <FilePreviewInput
                    files={files}
                    setFiles={setFiles}
                    imageFile={imageFile}
                    setImageFile={setImageFile}
                  />
                </div>
              </div>

              {/* Section 3: Costing Alert Info */}
              <div className="relative overflow-hidden p-5 bg-linear-to-br from-indigo-600 to-violet-700 rounded-2xl text-white shadow-xl shadow-indigo-100">
                <div className="relative z-10 flex gap-4">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md h-fit">
                    <Info size={18} />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold leading-none mb-1">
                      Costing Sheet Check
                    </h5>
                    <p className="text-xs text-indigo-100 leading-relaxed opacity-90">
                      Verify that all financial line items are reconciled before
                      submitting this call. Discrepancies may delay the approval
                      process.
                    </p>
                  </div>
                </div>
                {/* Decorative circles */}
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
              </div>
            </div>

            {/* Footer: Glassmorphism effect */}
            <footer className="px-8 py-6 bg-slate-50/80 backdrop-blur-md border-t border-slate-100 flex items-center justify-between gap-4">
              <Link
                to={`/manage-purchase-orders`}
                className="text-sm font-bold text-slate-500 hover:text-slate-600 transition-colors  px-2"
              >
                Discard
              </Link>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-10 py-3 rounded-2xl bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-400 transition-all active:scale-95 text-sm"
                >
                  Confirm & Submit
                </button>
              </div>
            </footer>
          </form>
        </main>
      )}
    </>
  );
};

export default InspectionCall;
