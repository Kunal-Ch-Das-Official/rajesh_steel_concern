import React, { useRef, useState, useCallback } from "react";
import { Upload, FileText, X, CheckCircle2 } from "lucide-react";
import type { DocumentType, TypeFileWithProgress } from "../../../../types/utility-types/InputTypes";

/* ---------------------------------- TYPES --------------------------------- */



interface Props {
  poFile: TypeFileWithProgress | null;
  setPoFile: React.Dispatch<React.SetStateAction<TypeFileWithProgress | null>>;
  loaFile: TypeFileWithProgress | null;
  setLoaFile: React.Dispatch<React.SetStateAction<TypeFileWithProgress | null>>;
}

/* -------------------------------- CONSTANTS -------------------------------- */

const MAX_SIZE_MB = 20;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const ACCEPTED_TYPE = "application/pdf";

/* ------------------------------ COMPONENT ---------------------------------- */

const SinglePdfUploader: React.FC<Props> = ({
  poFile,
  setPoFile,
  loaFile,
  setLoaFile,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedDocType, setSelectedDocType] = useState<DocumentType | "">("");
  const [isDragging, setIsDragging] = useState(false);

  /* ------------------------------ UPLOAD LOGIC ------------------------------ */

  const handleFile = useCallback(
    (file: File) => {
      if (!selectedDocType) {
        alert("Please select document type first (PO / LOA)");
        return;
      }

      const updateState = (state: TypeFileWithProgress) => {
        if (selectedDocType === "po") setPoFile(state);
        else setLoaFile(state);
      };

      // Bug Fix: Validation logic and state assignment
      if (file.type !== ACCEPTED_TYPE) {
        updateState({
          id: crypto.randomUUID(),
          file,
          progress: 0,
          error: "Only PDF files are allowed",
          isRemote: false,
        });
        return;
      }

      if (file.size > MAX_SIZE_BYTES) {
        updateState({
          id: crypto.randomUUID(),
          file,
          progress: 0,
          error: `File exceeds ${MAX_SIZE_MB}MB`,
          isRemote: false,
        });
        return;
      }

      // Success State
      updateState({
        id: crypto.randomUUID(),
        file,
        progress: 100,
        error: null,
        isRemote: false,
      });

      setSelectedDocType(""); // Reset selection after successful stage
    },
    [selectedDocType, setPoFile, setLoaFile]
  );

  /* ---------------------------- DRAG & DROP HANDLERS ------------------------- */

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  /* ------------------------------ REMOVE ----------------------------------- */

  const removeFile = (type: DocumentType) => {
    if (type === "po") setPoFile(null);
    else setLoaFile(null);
  };

  /* ------------------------------ UI BLOCK --------------------------------- */

  const renderFileCard = (file: TypeFileWithProgress | null, type: DocumentType) => {
    if (!file) return null;

    return (
      <div className={`p-4 bg-white border rounded-xl shadow-sm transition-all ${file.error ? 'border-red-200 bg-red-50/30' : 'border-gray-200'}`}>
        <div className="flex justify-between items-center">
          <div className="flex gap-3 items-center overflow-hidden">
            <span className={`size-10 flex items-center justify-center rounded-lg shrink-0 ${file.error ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
              <FileText size={20} />
            </span>

            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-800 truncate">
                <span className="text-gray-400 uppercase text-[10px] block font-bold leading-tight">
                    {type === 'po' ? 'Purchase Order' : 'Letter of Acceptance'}
                </span>
                {file.file?.name ?? file.url?.split("/").pop() ?? "Document.pdf"}
              </p>

              <div className="flex items-center gap-2 mt-0.5">
                {file.isRemote && file.url && (
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium underline"
                  >
                    View Document
                  </a>
                )}
                {file.error ? (
                  <p className="text-xs text-red-500 font-medium">{file.error}</p>
                ) : (
                   <span className="flex items-center gap-1 text-[11px] text-green-600 font-medium">
                     <CheckCircle2 size={12} /> Ready to submit
                   </span>
                )}
              </div>
            </div>
          </div>

          <button 
            onClick={() => removeFile(type)}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-400
             hover:text-rose-600 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 p-4">
      {/* Document Type Selector */}
      <div className="grid grid-cols-2 gap-4">
        {(['po', 'loa'] as const).map((type) => (
          <label 
            key={type}
            className={`
              relative flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all border-gray-200
              ${selectedDocType === type 
                ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100' 
                : 'border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-300'}
            `}
          >
            <input
              type="radio"
              name="docType"
              className="sr-only"
              checked={selectedDocType === type}
              onChange={() => setSelectedDocType(type)}
            />
            <span className={`text-sm font-bold ${selectedDocType === type ? 'text-blue-700' : 'text-gray-500'}`}>
              {type === 'po' ? 'Purchase Order' : 'Letter of Acceptance'}
            </span>
          </label>
        ))}
      </div>

      {/* Upload Box */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`
          relative cursor-pointer group p-10 border-2 border-dashed rounded-2xl text-center transition-all
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'}
          ${!selectedDocType ? 'opacity-50 grayscale cursor-not-allowed' : 'opacity-100'}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          hidden
          disabled={!selectedDocType}
          onChange={(e) => {
            if (e.target.files?.[0]) handleFile(e.target.files[0]);
            e.target.value = ""; // Reset input
          }}
        />

        <div className={`mx-auto size-14 mb-4 flex items-center justify-center rounded-full bg-blue-50 text-blue-600 group-hover:scale-110 transition-transform`}>
          <Upload size={28} />
        </div>
        
        <h3 className="text-sm font-bold text-gray-800">
          {!selectedDocType ? "Select type above first" : "Click or drag PDF here"}
        </h3>
        <p className="mt-1 text-xs text-gray-500 font-medium">
          PDF up to {MAX_SIZE_MB}MB
        </p>
      </div>

      {/* Files List */}
      <div className="space-y-3">
        {renderFileCard(poFile, "po")}
        {renderFileCard(loaFile, "loa")}
      </div>
    </div>
  );
};

export default SinglePdfUploader;