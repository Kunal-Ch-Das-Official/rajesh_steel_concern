import React, { type Dispatch, type SetStateAction } from "react";
import Option from "../../utils/ui/form-utils/options/Option";
import TextInput from "../../utils/ui/form-utils/inputs/TextInput";
import { Calendar } from "primereact/calendar";
import NumberInput from "../../utils/ui/form-utils/inputs/NumberInput";
import { Tag, ClipboardList, Lock } from "lucide-react";
import { TbTruckDelivery } from "react-icons/tb";
import ConsigneeWiseDelivery from "./ConsigneeWiseDelivery";
import type { TypeDeliveryTimelineDetails } from "./PurchaseOrderForm";
import type { TypeFileWithProgress } from "../../types/utility-types/InputTypes";
import SinglePdfUploader from "../../utils/ui/form-utils/file-input/FileWithProgress";

interface TypePurchaseOrderUpdateForm {
  setActions: {
    setPurchaseOrderNo: Dispatch<SetStateAction<string>>;
    setOrderingParty: Dispatch<SetStateAction<string>>;
    setProductCatalogueId: Dispatch<SetStateAction<string>>;
    setOrderReceiveDate: Dispatch<SetStateAction<Date | null>>;
    setOrderedQuantity: Dispatch<SetStateAction<number>>;
    setQuantityType: Dispatch<SetStateAction<"NOS" | "SET">>;
    setTotalWeight: Dispatch<SetStateAction<number | null>>;
    setDeliveryPeriod: Dispatch<SetStateAction<number>>;
    setMonthToBeDeliver: Dispatch<SetStateAction<Date | null>>;
    setInspectionAgency: Dispatch<SetStateAction<string>>;
    setOrderValue: Dispatch<SetStateAction<number>>;
    setSecurityDepositAmount: Dispatch<SetStateAction<number | null>>;
    setPaymentTerms: Dispatch<SetStateAction<string>>;
    setPoFile: Dispatch<SetStateAction<TypeFileWithProgress | null>>;
    setLoaFile: Dispatch<SetStateAction<TypeFileWithProgress | null>>;
    setDeliveryTimelineDetails: Dispatch<
      SetStateAction<TypeDeliveryTimelineDetails[]>
    >;
  };
  values: {
    poNumber: string;
    orderingPartyName: string;
    catalogueId: string;
    orderReceivedDate: Date | string | null; // Handle potential string from API
    orderedQuantity: number;
    quantityType: "NOS" | "SET";
    totalWeight: number | null;
    timeLine: number;
    expectedTimeLineInMonth: Date | string | null;
    inspectionAgency: string;
    orderValuation: number;
    securityDeposit: number | null;
    paymentTerms: string;
    consigneeData: any[];
    poFile: TypeFileWithProgress | null;
    loaFile: TypeFileWithProgress | null;
    deliveryTimelineDetails: TypeDeliveryTimelineDetails[];
  };
  handler: {
    handleUpdatePurchaseOrder: (
      event: React.FormEvent<HTMLFormElement>,
    ) => Promise<void>;
    handleRemoveConsignee: (id: string) => void;
  };
}

const PurchaseOrderUpdateForm: React.FC<TypePurchaseOrderUpdateForm> = ({
  setActions,
  values,
  handler,
}) => {
  // Layout Styles
  const sectionClass =
    "bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden";
  const headerClass =
    "flex items-center gap-2 px-6 py-4 bg-slate-50/50 border-b border-slate-100 text-slate-800 font-bold text-sm uppercase tracking-wider";
  const lockedFieldClass =
    "p-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-600 font-medium flex items-center justify-between";

  // Helper to ensure we are passing a Date object to PrimeReact
  const formatToDate = (dateValue: Date | string | null): Date | null => {
    if (!dateValue) return null;
    return typeof dateValue === "string" ? new Date(dateValue) : dateValue;
  };

  return (
    <form
      onSubmit={handler.handleUpdatePurchaseOrder}
      className="space-y-6 pb-10"
    >
      {/* 1. Document Section */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="w-full gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-800">
              Update Documents
            </h3>
            <div className="w-full">
              <div
                className={`p-4 rounded-xl border ${values.poFile || values.loaFile ? "border-blue-200 bg-blue-50" : "border-gray-100"}`}
              >
                <p className="text-[10px] uppercase font-bold text-gray-400 mb-2">
                  Attachment Management
                </p>
                <div className="bg-white rounded-xl border border-gray-100 p-2">
                  <SinglePdfUploader
                    poFile={values.poFile}
                    setPoFile={setActions.setPoFile}
                    loaFile={values.loaFile}
                    setLoaFile={setActions.setLoaFile}
                  />
                </div>
              </div>
            </div>
          </div>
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
            <div className="w-full">
              <h4 className="text-sm mb-2 text-gray-700 font-medium">
                Purchase Order Number
              </h4>
              <div className={lockedFieldClass}>
                <span>{values.poNumber}</span>
                <Lock size={14} className="text-slate-400" />
              </div>
            </div>

            <div className="w-full">
              <h4 className="text-sm mb-2 text-gray-700 font-medium">
                Purchase Order Date *
              </h4>
              <Calendar
                value={formatToDate(values.orderReceivedDate)} // CRITICAL: Format to Date object
                onChange={(e) =>
                  setActions.setOrderReceiveDate(e.value as Date | null)
                }
                showIcon
                placeholder="Select date"
                className="w-full"
                dateFormat="dd/mm/yy"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TextInput
              defaultText={values.orderingPartyName}
              inputLabel="Order Received From"
              textValue={setActions.setOrderingParty}
              placeHolderText="e.g. Office of the Dy material manager"
              isRequired={true}
              fieldId="update_ordering_party"
            />
            <div className="w-full">
              <h4 className="text-sm mb-2 text-gray-700 font-medium">
                Catalogue Selection Reference
              </h4>
              <div className={lockedFieldClass}>
                <span className="truncate">
                  {values.catalogueId || "Not available"}
                </span>
                <Lock size={14} className="text-slate-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Consignee Wise Delivery Distribution */}
      {values.deliveryTimelineDetails.length > 0 && (
        <section className={sectionClass}>
          <div className={headerClass}>
            <ClipboardList size={18} className="text-blue-600" />
            Consignee Wise Delivery Schedule
          </div>
          <div className="p-6 space-y-4">
            <div className="hidden lg:grid grid-cols-[1.5fr_1fr_80px_1.5fr] gap-4 px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Location</span>
              <span>Quantity</span>
              <span>Unit</span>
              <span>Delivery Date</span>
            </div>

            {values.deliveryTimelineDetails.map((item, index) => (
              <ConsigneeWiseDelivery
                key={item.consigneeId || index}
                index={index}
                timelineItem={item}
                // Remove the defaultDateValue prop
                setDeliveryTimelineDetails={
                  setActions.setDeliveryTimelineDetails
                }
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
              value={values.inspectionAgency}
              onChange={setActions.setInspectionAgency}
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
              defaultNumber={values.orderValuation}
              placeHolderText="Order Value"
              inputLabel="Order Valuation"
              numberValue={setActions.setOrderValue}
              isRequired={true}
              fieldId="update_order_value"
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <NumberInput
              defaultNumber={values.securityDeposit || 0}
              placeHolderText="Security Deposit Amount"
              inputLabel="Security Deposit Amount"
              numberValue={setActions.setSecurityDepositAmount}
              isRequired={true}
              fieldId="update_security_deposit"
            />
            <TextInput
              defaultText={values.paymentTerms}
              placeHolderText="Payment terms"
              inputLabel="Payment Terms"
              textValue={setActions.setPaymentTerms}
              isRequired={true}
              fieldId="update_payment_terms"
            />
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex justify-end items-center gap-4 mt-8">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-8 py-3 text-slate-600 font-semibold hover:bg-slate-100 rounded-2xl transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-10 py-3 bg-linear-to-r from-blue-600 to-indigo-700 text-white font-bold rounded-2xl shadow-lg hover:shadow-blue-200 hover:scale-[1.02] active:scale-95 transition-all"
        >
          Update Purchase Order
        </button>
      </div>
    </form>
  );
};

export default PurchaseOrderUpdateForm;
