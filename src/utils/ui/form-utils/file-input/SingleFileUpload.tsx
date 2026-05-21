import React, {
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { FaFileLines } from "react-icons/fa6";
import type { TypeSingleUploadInput } from "../../../../types/component-types/TypeComponentProps";

interface TypeSingleFileUploadProps {
  selectedFile: TypeSingleUploadInput | null;
  setSelectedFile: Dispatch<SetStateAction<TypeSingleUploadInput | null>>;
  accept: string
}

const SingleFileUpload: React.FC<TypeSingleFileUploadProps> = ({
  selectedFile,
  setSelectedFile,
  accept
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    setSelectedFile({ file, previewUrl });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const removeFile = () => {
    if (selectedFile?.file && selectedFile.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(selectedFile.previewUrl);
    }
    setSelectedFile(null);
  };

  /* ✅ CORRECT IMAGE CHECK */
  const isImage =
    !!selectedFile &&
    ((selectedFile.file && selectedFile.file.type.startsWith("image/")) ||
      (!selectedFile.file &&
        /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(selectedFile.previewUrl)));

  return (
    <div className="w-full py-8 border border-blue-100 rounded-lg bg-blue-50 flex items-center justify-center p-6">
      <main className="w-full max-w-3xl">
        <article
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`relative bg-white shadow-xl rounded-md p-8 border-2 border-dashed
            ${isDragging ? "border-blue-600 bg-blue-50" : "border-gray-300"}`}
        >
          {/* Upload area */}
          {!selectedFile && (
            <div className="flex flex-col items-center justify-center py-16">
              <p className="font-semibold text-gray-800 mb-2">
                Drag & drop a file here
              </p>
              <p className="text-sm text-gray-500 mb-4">or</p>

              <input
                ref={fileInputRef}
                type="file" 
                accept={accept}
                className="hidden"
                onChange={handleInputChange}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded cursor-pointer"
              >
                Upload a file
              </button>
            </div>
          )}

          {/* Preview */}
          {selectedFile && (
            <div className="flex flex-col items-center">
              {isImage ? (
                <img
                  src={selectedFile.previewUrl}
                  alt="preview"
                  className="w-40 h-40 object-contain rounded-md mb-4"
                />
              ) : (
                <div className="w-full h-40 flex items-center justify-center
                 bg-gray-100 rounded-md mb-4">
                  <div className="flex flex-col justify-center">
                    <p className="flex justify-center my-2">
                      <FaFileLines className="text-3xl" />
                    </p>
                    <span className="text-gray-700 text-sm text-center">
                      {selectedFile.file?.name ?? "File selected"}
                    </span>
                  </div>
                </div>
              )}

              {selectedFile.file && (
                <p className="text-sm text-gray-700 mb-4">
                  {selectedFile.file.name} (
                  {(selectedFile.file.size / 1024).toFixed(1)} KB)
                </p>
              )}

              <button
                type="button"
                onClick={removeFile}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </article>
      </main>
    </div>
  );
};

export default SingleFileUpload;
