import React, { useState, useRef, useCallback } from "react";
import { FiUploadCloud, FiFile } from "react-icons/fi";
import { MdImage } from "react-icons/md";
import { FaRegTrashCan } from "react-icons/fa6";
import defaultFileImage from "../../../../assets/icons/initial_file.webp";
import type { TypeFilePreviewInput } from "../../../../types/utility-types/InputTypes";

const FilePreviewInput: React.FC<TypeFilePreviewInput> = ({
  files,
  setFiles,
  isOnlyPDF = false,
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLUListElement>(null);

  const handleFileInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newFiles = Array.from(event.target.files || []);
      newFiles.forEach((file) => {
        const url = URL.createObjectURL(file);
        setFiles((prevFiles) => [...prevFiles, { url, file }]);
      });
      if (event.target.value) {
        event.target.value = ""; // Reset the input to allow selecting the same file again
      }
    },
    [setFiles],
  );

  const handleButtonClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDraggingOver(false);
      const newFiles = Array.from(event.dataTransfer.files || []);
      newFiles.forEach((file) => {
        const url = URL.createObjectURL(file);
        setFiles((prevFiles) => [...prevFiles, { url, file }]);
      });
    },
    [setFiles],
  );

  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (event.dataTransfer.types.includes("Files")) {
        setIsDraggingOver(true);
      }
    },
    [],
  );

  const handleDragLeave = useCallback(() => {
    setIsDraggingOver(false);
  }, []);

  const handleDelete = useCallback(
    (urlToDelete: string) => {
      setFiles((prevFiles) =>
        prevFiles.filter((item) => item.url !== urlToDelete),
      );
    },
    [setFiles],
  );

  const handleCancel = useCallback(() => {
    setFiles([]);
  }, [setFiles]);

  return (
    <main
      className="border border-[#e9e9e9] shadow shadow-green-100 rounded-md bg-white container mx-auto
     max-w-5xl h-full"
    >
      <article
        aria-label="File Upload Modal"
        className="relative h-full flex flex-col bg-white shadow rounded-md"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {/* overlay */}
        <div
          id="overlay"
          className={`w-full h-full absolute top-0 left-0 pointer-events-none z-50 flex flex-col items-center justify-center rounded-md transition-opacity duration-300 ${
            isDraggingOver ? "opacity-100 bg-white/70" : "opacity-0"
          }`}
        >
          <FiUploadCloud className="fill-current w-12 h-12 mb-3 text-blue-700" />
          <p className="text-lg text-blue-700">Drop files to upload</p>
        </div>

        {/* scroll area */}
        <section className="h-full overflow-auto p-8 w-full flex flex-col">
          <header
            className="border-dashed border-2 border-gray-400 py-12 flex flex-col 
          justify-center items-center"
          >
            <p className="mb-3 font-semibold text-gray-900 flex flex-wrap justify-center">
              <span>Drag and drop your</span>&nbsp;
              <span>files anywhere or</span>
            </p>
            <p
              className={`${isOnlyPDF === true ? "flex" : "hidden"} mb-3 text-blue-800 flex-wrap justify-center text-xs`}
            >
              <span>Only PDF formats are allowed</span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileInputChange}
            />
            <button
              id="button"
              type="button"
              className="mt-2 rounded-sm px-3 py-1 bg-gray-200 hover:bg-gray-300 
                focus:shadow-outline focus:outline-none cursor-pointer"
              onClick={handleButtonClick}
            >
              Upload a file
            </button>
          </header>

          <h1 className="pt-8 pb-3 font-semibold sm:text-lg text-gray-900">
            To Upload
          </h1>

          <ul
            id="gallery"
            ref={galleryRef}
            className="flex flex-1 flex-wrap -m-1 max-h-[300px] overflow-y-auto"
          >
            {files?.length === 0 ? (
              <li
                id="empty"
                className="h-full w-full text-center flex flex-col items-center justify-center"
              >
                <img
                  className="mx-auto w-32"
                  height={100}
                  width={100}
                  src={defaultFileImage}
                  alt="no data"
                />
                <span className="text-sm text-gray-500">No files selected</span>
              </li>
            ) : (
              files &&
              files.map(({ url, file }) => (
                <li
                  key={url}
                  className="block p-1 w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/3
                     xl:w-1/3 h-28 overflow-y-scroll overflow-x-hidden
                    scrollbar-thin-custom no-scrollbar"
                >
                  <article
                    tabIndex={0}
                    className="group w-full h-full rounded-md focus:outline-none
                       focus:shadow-outline relative bg-gray-100 cursor-pointer shadow-sm"
                  >
                    {file.type.startsWith("image/") && (
                      <img
                        alt="upload preview"
                        height={100}
                        width={100}
                        className="img-preview w-full h-full sticky object-cover rounded-md bg-fixed"
                        src={url}
                      />
                    )}

                    <section
                      className="flex flex-col rounded-md text-xs wrap-break-word w-full 
                      h-full z-20 absolute top-0 py-2 px-3  group-hover:bg-transparent"
                    >
                      {file.type.startsWith("image/") ? (
                        ""
                      ) : (
                        <h6 className="flex-1 group-hover:text-blue-800">
                          {file.name}
                        </h6>
                      )}
                      <div
                        className={`${
                          file.type.startsWith("image/")
                            ? "hidden"
                            : "inline-flex items-center"
                        }`}
                      >
                        <span className="p-1 text-blue-800">
                          {file.type.startsWith("image/") ? (
                            <MdImage className="fill-current w-4 h-4 ml-auto pt-1" />
                          ) : (
                            <FiFile className="fill-current w-4 h-4 ml-auto pt-1" />
                          )}
                        </span>
                        <p className="pt-1 text-xs text-gray-700">
                          {file.size > 1024
                            ? file.size > 1048576
                              ? `${Math.round(file.size / 1048576)}mb`
                              : `${Math.round(file.size / 1024)}kb`
                            : `${file.size}b`}
                        </p>
                        <button
                          className="delete ml-auto focus:outline-none bg-gray-300 p-1
                             rounded-md text-gray-800 cursor-pointer"
                          onClick={() => handleDelete(url)}
                        >
                          <FaRegTrashCan className="pointer-events-none fill-current w-4 h-4 ml-auto" />
                        </button>
                      </div>
                    </section>

                    {file.type.startsWith("image/") && (
                      <section
                        className="hidden group-hover:flex flex-col rounded-md text-xs
                         wrap-break-word w-full h-full z-20 absolute top-0 py-2 px-3 bg-black/50 text-white"
                      >
                        <h1 className="flex-1">{file.name}</h1>
                        <div className="flex">
                          <span className="p-1">
                            <MdImage className="fill-current w-4 h-4 ml-auto pt-0.5" />
                          </span>
                          <p className="p-1 text-xs">
                            {file.size > 1024
                              ? file.size > 1048576
                                ? `${Math.round(file.size / 1048576)}mb`
                                : `${Math.round(file.size / 1024)}kb`
                              : `${file.size}b`}
                          </p>
                          <button
                            className="delete ml-auto focus:outline-none bg-gray-700
                              cursor-pointer p-1 rounded-md"
                            onClick={() => handleDelete(url)}
                          >
                            <FaRegTrashCan className="pointer-events-none fill-current w-4 h-4 ml-auto" />
                          </button>
                        </div>
                      </section>
                    )}
                  </article>
                </li>
              ))
            )}
          </ul>
        </section>

        {/* sticky footer */}
        <footer className="flex justify-end px-8 pb-8 pt-4">
          <button
            id="cancel"
            className="ml-3 rounded-md px-3 py-1 hover:bg-gray-300 focus:shadow-outline
             focus:outline-none cursor-pointer"
            onClick={handleCancel}
            disabled={files?.length === 0}
          >
            Cancel
          </button>
        </footer>
      </article>
    </main>
  );
};

export default FilePreviewInput;
