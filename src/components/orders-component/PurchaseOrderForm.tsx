import React, {
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import SingleFileUpload from "../../utils/ui/form-utils/file-input/SingleFileUpload";
import type { TypeSingleUploadInput } from "../../types/component-types/TypeComponentProps";
import Option from "../../utils/ui/form-utils/options/Option";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import { Calendar } from "primereact/calendar";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";
import { Tag, ClipboardList } from "lucide-react";
import { TbTruckDelivery } from "react-icons/tb";
import ProductCatalogueSuggestion from "../../utils/ledger-input/ProductCatalogueSuggestion";
import ConsigneeWiseDelivery from "./ConsigneeWiseDelivery";

// export interface TypeDeliveryTimelineDetails {
//   id: string;
//   location: string;
//   quantity: number;
//   quantityType: "NOS" | "SET";
//   deliveryDate: Date | null;
//   state: string;
//   rate: number;
// }

export interface TypeDeliveryTimelineDetails {
  consigneeId: string;
  location: string;
  quantity: number;
  quantityType: "SET" | "NOS";
  startDate: Date | null;
  deliveryDate: Date | null;
  totalStages: number;
  state: string;
  rate: number;
}

interface TypePurchaseOrderForm {
  deliveryTimelineDetails: TypeDeliveryTimelineDetails[];
  setDeliveryTimelineDetails: Dispatch<
    SetStateAction<TypeDeliveryTimelineDetails[]>
  >;
  documentType: string;
  setDocumentType: Dispatch<SetStateAction<string>>;
  selectedFile: TypeSingleUploadInput | null;
  setSelectedFile: Dispatch<SetStateAction<TypeSingleUploadInput | null>>;
  setPurchaseOrderNo: Dispatch<SetStateAction<string | null>>;
  setOrderingParty: Dispatch<SetStateAction<string>>;
  setProductCatalogueId: Dispatch<SetStateAction<string | null>>;
  orderReceiveDate: Date | null;
  setOrderReceiveDate: Dispatch<SetStateAction<Date | null>>;
  orderedQuantity: number;
  singleProductWeight: number | null;
  setTotalWeight: Dispatch<SetStateAction<number>>;
  inspectionAgency: string | null;
  setInspectionAgency: Dispatch<SetStateAction<string | null>>;
  setOrderValue: Dispatch<SetStateAction<number>>;
  setSecurityDepositAmount: Dispatch<SetStateAction<number | null>>;
  setPaymentTerms: Dispatch<SetStateAction<string | null>>;
  handleRegisterPurchaseOrder: (
    event: React.FormEvent<HTMLFormElement>,
  ) => Promise<void>;
}

const PurchaseOrderForm: React.FC<TypePurchaseOrderForm> = ({
  documentType,
  setDocumentType,
  selectedFile,
  setSelectedFile,
  setPurchaseOrderNo,
  setOrderingParty,
  setProductCatalogueId,
  orderReceiveDate,
  setOrderReceiveDate,
  orderedQuantity,
  singleProductWeight,
  setTotalWeight,
  inspectionAgency,
  setInspectionAgency,
  setOrderValue,
  setSecurityDepositAmount,
  setPaymentTerms,
  handleRegisterPurchaseOrder,
  deliveryTimelineDetails,
  setDeliveryTimelineDetails,
}) => {
  const [isUnselected, setIsUnselected] = useState<boolean>(false);

  /* -------------------------------------------------------------------------- */
  /* WEIGHT CALCULATION LOGIC                                                   */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    if (isUnselected || !singleProductWeight) {
      setTotalWeight(0);
    } else {
      const total = Number(singleProductWeight) * Number(orderedQuantity || 0);
      setTotalWeight(total);
    }
  }, [singleProductWeight, orderedQuantity, isUnselected, setTotalWeight]);

  // Styles
  const sectionClass =
    "bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden";
  const headerClass =
    "flex items-center gap-2 px-6 py-4 bg-slate-50/50 border-b border-slate-100 text-slate-800 font-bold text-sm uppercase tracking-wider";

  return (
    <form onSubmit={handleRegisterPurchaseOrder} className="space-y-6 pb-10">
      {/* 1. Document Section */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-full">
            <h3 className="text-sm font-semibold text-gray-800 mb-1">
              Select Documents
            </h3>
            <p className="text-sm text-gray-500">
              Add your document and select the document type
            </p>
          </div>
          <div className="w-full">
            <Option
              isRequired={true}
              label="Select Document type"
              value={documentType}
              onChange={setDocumentType}
              placeholder="Select a value.."
              options={[
                { label: "Purchase Order Docs", value: "purchase_order_docs" },
                {
                  label: "Letter of Acceptance",
                  value: "letter_of_acceptance",
                },
              ]}
            />
          </div>
        </div>
        <div className="mt-4">
          <SingleFileUpload
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            accept="application/pdf,application/vnd.ms-excel"
          />
        </div>
      </section>

      {/* 2. Order Specifications */}
      <section className={sectionClass}>
        <div className={headerClass}>
          <Tag size={18} className="text-orange-500" />
          Order Specifications
        </div>
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TextInput
              defaultText={undefined}
              inputLabel="Purchase Order Number"
              textValue={setPurchaseOrderNo}
              placeHolderText="e.g. #PO-2024-001"
              isRequired={true}
              fieldId="purchase_order_number"
            />
            <div className="w-full">
              <h4 className="text-sm mb-2 flex gap-1 text-gray-700 font-medium">
                <span>Purchase Order Date</span>
                <span className="text-rose-500">*</span>
              </h4>
              <Calendar
                value={orderReceiveDate}
                onChange={(e) => setOrderReceiveDate(e.value as Date | null)}
                showIcon
                placeholder="Select date"
                className="w-full"
                dateFormat="dd/mm/yy"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TextInput
              defaultText={undefined}
              inputLabel="Order Received From"
              textValue={setOrderingParty}
              placeHolderText="e.g. Office of the Dy material manager"
              isRequired={true}
              fieldId="ordering_party_name"
            />
            <ProductCatalogueSuggestion
              onSelect={(item) => setProductCatalogueId(item.id)}
              setIsUnselected={setIsUnselected}
              inputLabel="Catalogue Selection Reference"
              placeHolderText="Search items..."
              isRequired={true}
              fieldId="catalogue_reference"
            />
          </div>
        </div>
      </section>

      {/* 4. Consignee Wise Delivery Distribution */}
      {deliveryTimelineDetails.length > 0 && (
        <section className={sectionClass}>
          <div className={headerClass}>
            <ClipboardList size={18} className="text-blue-600" />
            Consignee Wise Delivery Schedule
          </div>
          <div className="p-6 space-y-4">
            {/* Header row for desktop */}
            <div className="hidden lg:grid grid-cols-[1.5fr_1fr_80px_1.5fr] gap-4 px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Location</span>
              <span>Quantity</span>
              <span>Unit</span>
              <span>Delivery Date</span>
            </div>

            {deliveryTimelineDetails.map((item, index) => (
              <ConsigneeWiseDelivery
                key={item.consigneeId || index}
                index={index}
                timelineItem={item}
                setDeliveryTimelineDetails={setDeliveryTimelineDetails}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. Financials & Inspection */}
      <section className={sectionClass}>
        <div className={headerClass}>
          <TbTruckDelivery size={18} className="text-rose-500" />
          Financials & Inspection
        </div>
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Option
              isRequired={true}
              label="Select Inspection Agency"
              value={inspectionAgency || ""}
              onChange={setInspectionAgency}
              placeholder="Select agency..."
              options={[
                { label: "Consignee Inspection", value: "Consignee" },
                { label: "RITES Ltd", value: "RITES" },
                { label: "Intertek India Pvt. Ltd", value: "Intertek" },
                { label: "Bureau Veritas India Pvt. Ltd.", value: "BVI" },
                { label: "TUV India Pvt. Ltd.", value: "TUV" },
                { label: "Third-Party Inspections", value: "TPI" },
              ]}
            />
            <NumberInput
              defaultNumber={undefined}
              placeHolderText="Order Value"
              inputLabel="Order Valuation"
              numberValue={setOrderValue}
              isRequired={true}
              fieldId="order_value"
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <NumberInput
              defaultNumber={undefined}
              placeHolderText="Security Deposit Amount"
              inputLabel="Security Deposit Amount"
              numberValue={setSecurityDepositAmount}
              isRequired={true}
              fieldId="security_deposit_amount"
            />
            <TextInput
              defaultText={undefined}
              placeHolderText="Payment terms"
              inputLabel="Payment Terms"
              textValue={setPaymentTerms}
              isRequired={true}
              fieldId="payment_terms"
            />
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex justify-end items-center gap-4 mt-8">
        <button
          type="button"
          className="px-8 py-3 text-slate-600 font-semibold hover:bg-slate-100 rounded-2xl transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-10 py-3 bg-linear-to-r from-green-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
        >
          Register Purchase Order
        </button>
      </div>
    </form>
  );
};

export default PurchaseOrderForm;
