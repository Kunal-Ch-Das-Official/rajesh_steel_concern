import React, {
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import FilePreviewInput from "../../utils/ui/form-utils/file-input/FilePreviewInput";
import { Modal } from "../../utils/ui/modals";
import { saveDraft } from "../../helpers/local-storage/storage";

import {
  MdOutlineAddLink,
  MdOutlineClosedCaptionDisabled,
} from "react-icons/md";
import { BsTrash } from "react-icons/bs";
import { LuSaveAll } from "react-icons/lu";

import type {
  ConsigneeDetail,
  LprDetail,
} from "../../types/component-types/TypeComponentProps";

import type { TypeFileItem } from "../../types/utility-types/InputTypes";

import TextArea from "../../utils/ui/form-utils/inputs/TextArea";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";

import TransparentBtn from "../../utils/ui/buttons/TransparentBtn";
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import { Calendar } from "primereact/calendar";

interface SectionProps<T> {
  title: string;
  items: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  renderItem: (item: T) => React.ReactNode;
  disableAdd?: boolean;
}

function Section<T>({
  title,
  items,
  onAdd,
  onRemove,
  renderItem,
  disableAdd,
}: SectionProps<T>) {
  return (
    <section
      className="
      rounded-2xl
      p-4 sm:p-5 md:p-6
      border border-slate-200
      bg-linear-to-br from-white via-emerald-50 to-sky-50
      shadow-lg shadow-slate-200/40
      hover:shadow-xl hover:shadow-emerald-100/50
      transition-all duration-300
    "
    >
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
        <h2 className="text-base sm:text-lg font-semibold text-gray-700">
          {title}
        </h2>

        <button
          type="button"
          disabled={disableAdd}
          onClick={onAdd}
          className={`
            flex items-center justify-center gap-2
            px-4 py-2
            rounded-xl
            text-sm font-medium
            transition-all duration-200
            shadow-sm
            ${
              disableAdd
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-linear-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white cursor-pointer"
            }
          `}
        >
          <MdOutlineAddLink />
          Add
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-gray-500 italic">No entries added yet</p>
      ) : (
        <div className="space-y-3 mt-4">
          {items.map((item, i) => (
            <div
              key={i}
              className="
              flex flex-col sm:flex-row
              justify-between
              gap-3
              items-start sm:items-center
              bg-white
              border border-slate-200
              rounded-xl
              p-4
              shadow-sm
              hover:shadow-md
              transition-all duration-200
            "
            >
              <div className="text-sm w-full">{renderItem(item)}</div>

              <button
                type="button"
                onClick={() => onRemove(i)}
                className="
                text-rose-600
                hover:text-white
                hover:bg-rose-600
                border border-rose-300
                px-3 py-1.5
                rounded-lg
                flex items-center gap-1
                cursor-pointer
                text-xs
                font-medium
                transition-all duration-200
                w-full sm:w-auto
                justify-center
              "
              >
                <BsTrash /> Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface TypeTenderUploadForm {
  files: TypeFileItem[];
  setFiles: Dispatch<SetStateAction<TypeFileItem[]>>;
  imageFile: File | null;
  setImageFile: Dispatch<SetStateAction<File | null>>;
  itemDescription: string;
  lprDetails: LprDetail[];
  consignees: ConsigneeDetail[];
  setItemDescription: Dispatch<SetStateAction<string>>;
  setLprDetails: Dispatch<SetStateAction<LprDetail[]>>;
  setConsignees: Dispatch<SetStateAction<ConsigneeDetail[]>>;
  setTenderNo: Dispatch<SetStateAction<string>>;

  tenderDate: Date | null;
  setTenderDate: Dispatch<SetStateAction<Date | null>>;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  quantityType: "SET" | "NOS";
  setQuantityType: Dispatch<SetStateAction<"SET" | "NOS">>;
}

const TenderUploadForm: React.FC<TypeTenderUploadForm> = ({
  files,
  setFiles,
  itemDescription,
  lprDetails,
  consignees,
  setItemDescription,
  setLprDetails,
  setConsignees,
  handleSubmit,
  imageFile,
  setImageFile,
  setTenderNo,
  tenderDate,
  setTenderDate,
  quantityType,
  setQuantityType,
}) => {
  const [lprModalOpen, setLprModalOpen] = useState(false);
  const [consigneeModalOpen, setConsigneeModalOpen] = useState(false);

  const [lprTemp, setLprTemp] = useState<LprDetail>({
    companyName: "",
    zone: "",
    quotation: 0,
  });

  const [consigneeTemp, setConsigneeTemp] = useState<ConsigneeDetail>({
    location: "",
    state: "",
    quantity: 0,
    quantityType: "NOS",
  });

  useEffect(() => {
    saveDraft({ itemDescription, lprDetails, consignees });
  }, [itemDescription, lprDetails, consignees]);

  const handleAddLpr = () => {
    setLprDetails((p) => [...p, lprTemp]);

    setLprTemp({
      companyName: "",
      zone: "",
      quotation: 0,
    });

    setLprModalOpen(false);
  };

  const handleAddConsignee = () => {
    // Ensure the current quantityType selection is captured
    const newConsignee = {
      ...consigneeTemp,
      quantityType: quantityType, // This captures the 'NOS' | 'SET' state
    };

    setConsignees((p) => [...p, newConsignee]);

    // Reset temp state
    setConsigneeTemp({
      location: "",
      state: "",
      quantity: 0,
      quantityType: "NOS",
    });

    setConsigneeModalOpen(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="
      max-w-7xl mx-auto
      p-3 sm:p-5 md:p-6 lg:p-8
      rounded-2xl
      bg-linear-to-br from-white via-slate-50 to-emerald-50
      border border-slate-200
      shadow-xl shadow-emerald-100/40
    "
    >
      <FilePreviewInput
        files={files}
        setFiles={setFiles}
        imageFile={imageFile}
        setImageFile={setImageFile}
        isOnlyPDF={true}
      />

      <div className="my-8 space-y-6 rounded-2xl border border-slate-100 bg-slate-50/50 p-6 lg:p-8">
        {/* Header for this section (Optional but adds "Tally/ERP" professional feel) */}
        <div className="border-b border-slate-200 pb-4">
          <h3 className="text-lg font-semibold text-slate-800">
            General Information
          </h3>
          <p className="text-sm text-slate-500">
            Provide the tender identity and core specifications.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* Tender Number - Using a wrapper for potential width control */}
          <div className="flex justify-center flex-col lg:flex-row lg:justify-between items-center gap-2.5 ">
            <TextInput
              inputLabel="Tender Number"
              defaultText={undefined}
              textValue={setTenderNo}
              placeHolderText="e.g. TNDR/2024/001"
              isRequired={true}
              fieldId="tender_no"
              // Note: Ensure your TextInput component applies a clean focus ring (e.g., focus:ring-blue-500)
            />

            <div className="w-full">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Tender Date <span className="text-rose-500">*</span>
              </label>
              <Calendar
                value={tenderDate}
                onChange={(e) => setTenderDate(e.value as Date | null)}
                showIcon
                dateFormat="dd/mm/yy"
                placeholder="Select Tender Date"
                className="w-full"
              />
            </div>
          </div>

          {/* Item Description - Full width to allow for long text */}
          <div className="w-full">
            <TextArea
              defaultText={undefined}
              textareaLabel="Item Description"
              onChange={setItemDescription}
              placeHolderText="Detail the material specifications, quality requirements, etc."
              isRequired
              fieldId="item_description"
              // Note: Add 'rows={4}' inside your TextArea component if it supports it
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 md:gap-6 mt-6">
        <Section
          title="Lowest Purchase Rate (LPR)"
          items={lprDetails}
          onAdd={() => setLprModalOpen(true)}
          onRemove={(i) =>
            setLprDetails((p) => p.filter((_, idx) => idx !== i))
          }
          renderItem={(item) => (
            <div className="flex flex-col gap-2">
              <div className="text-sm font-semibold text-gray-800">
                {item.companyName}
              </div>

              <div className="text-xs text-gray-500">
                Railway Zone:
                <span className="ml-1 font-medium text-gray-700">
                  {item.zone}
                </span>
              </div>

              <div className="flex items-center gap-1 text-sm font-semibold text-emerald-700">
                ₹ {item.quotation.toLocaleString("en-IN")}
              </div>
            </div>
          )}
        />

        <Section
          title="Consignee Details"
          items={consignees}
          onAdd={() => setConsigneeModalOpen(true)}
          onRemove={(i) =>
            setConsignees((p) => p.filter((_, idx) => idx !== i))
          }
          renderItem={(item) => (
            <div className="flex flex-col gap-2">
              <div className="text-sm font-semibold text-gray-800">
                {item.location}
              </div>

              <div className="text-xs text-gray-500">
                State:
                <span className="ml-1 font-medium text-gray-700">
                  {item.state}
                </span>
              </div>

              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold w-fit">
                Qty: {item.quantity.toLocaleString("en-IN")}/{item.quantityType}
              </span>
            </div>
          )}
        />
      </div>

      <div className="flex justify-end mt-6">
        <button
          type="submit"
          className="
          bg-linear-to-r from-blue-600 to-indigo-600
          hover:from-blue-700 hover:to-indigo-700
          text-white
          px-6 sm:px-8
          py-2.5
          rounded-xl
          cursor-pointer
          font-semibold
          shadow-lg shadow-blue-200/50
          transition-all duration-200
          hover:scale-[1.02]
        "
        >
          Submit Docs
        </button>
      </div>

      <Modal
        isOpen={lprModalOpen}
        onClose={() => setLprModalOpen(false)}
        className="w-full max-w-[95vw] sm:max-w-[700px] mx-auto m-2 sm:m-4 rounded-2xl"
      >
        <div className="space-y-4 p-4 sm:p-6">
          <TextInput
            defaultText={undefined}
            inputLabel="Company Name"
            placeHolderText="Enter company name"
            isRequired
            textValue={(v) => setLprTemp({ ...lprTemp, companyName: v })}
            fieldId="company"
          />

          <section className="flex flex-col md:flex-row gap-2">
            <TextInput
              defaultText={undefined}
              placeHolderText="Railway zone"
              inputLabel="Railway zone"
              isRequired
              textValue={(v) => setLprTemp({ ...lprTemp, zone: v })}
              fieldId="zone"
            />

            <NumberInput
              defaultNumber={undefined}
              placeHolderText="Quoted rate"
              isRequired
              inputLabel="Quoted Rate"
              numberValue={(v) =>
                setLprTemp({ ...lprTemp, quotation: Number(v) })
              }
              fieldId="quotation"
            />
          </section>

          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <TransparentBtn
              btnType="button"
              btnText="Close"
              handleBtnClick={() => setLprModalOpen(false)}
              iconsLogo={<MdOutlineClosedCaptionDisabled />}
            />

            <ThemeBtn
              btnType="button"
              btnText="Add LPR"
              iconsLogo={<LuSaveAll />}
              handleBtnClick={handleAddLpr}
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={consigneeModalOpen}
        onClose={() => setConsigneeModalOpen(false)}
        className="w-full max-w-[95vw] sm:max-w-[700px] mx-auto m-2 sm:m-4 rounded-2xl"
      >
        <div className="space-y-4 p-4 sm:p-6">
          <TextInput
            defaultText={undefined}
            placeHolderText="Consignee location"
            inputLabel="Location"
            isRequired
            textValue={(v) =>
              setConsigneeTemp({ ...consigneeTemp, location: v })
            }
            fieldId="location"
          />

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              defaultText={undefined}
              placeHolderText="State"
              inputLabel="State"
              isRequired
              textValue={(v) =>
                setConsigneeTemp({ ...consigneeTemp, state: v })
              }
              fieldId="state"
            />

            <div className="grid grid-cols-2 gap-2">
              <NumberInput
                defaultNumber={undefined}
                placeHolderText="0"
                isRequired
                inputLabel="Quantity"
                numberValue={(v) =>
                  setConsigneeTemp({ ...consigneeTemp, quantity: Number(v) })
                }
                fieldId="qty"
              />

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700">
                  Unit <span className="text-rose-600">*</span>
                </label>
                <div className="inline-flex p-1 bg-slate-100 rounded-xl w-full h-[42px]">
                  <button
                    type="button"
                    onClick={() => setQuantityType("NOS")}
                    className={`flex-1 text-xs font-bold rounded-lg transition-all ${
                      quantityType === "NOS"
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    NOS
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuantityType("SET")}
                    className={`flex-1 text-xs font-bold rounded-lg transition-all ${
                      quantityType === "SET"
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    SET
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <TransparentBtn
              btnType="button"
              btnText="Cancel"
              handleBtnClick={() => setConsigneeModalOpen(false)}
              iconsLogo={<MdOutlineClosedCaptionDisabled />}
            />
            <ThemeBtn
              btnType="button"
              btnText="Save Consignee"
              iconsLogo={<LuSaveAll />}
              handleBtnClick={handleAddConsignee}
            />
          </div>
        </div>
      </Modal>
    </form>
  );
};

export default TenderUploadForm;
