import React from "react";
import {
  Settings,
  Factory,
  Truck,
  Calendar,
  Box,
  ClipboardList,
  MapPin,
} from "lucide-react";
import { Link } from "react-router";

/** * Type Definitions
 */
interface ItemPhoto {
  publicId: string;
  accessUrl: string;
}

interface ProductCatalogueRef {
  itemName: string;
  itemPhoto: ItemPhoto;
  itemMeasurement: string;
  itemWeight: number;
}

interface PurchaseOrderRel {
  orderingParty: string;
  zone: string;
  PONumber: string;
}

interface ProductionRecord {
  purchaseOrderRel: PurchaseOrderRel;
  productCatalogueRef: ProductCatalogueRef;
}

interface InhouseProductionRel {
  id: string;
  productionProcessId: string;
  totalStage: number;
  requiredQty: number;
  isFinishedGood: boolean;
  createdAt: string;
  updatedAt: string;
}

interface VendorProductionRel {
  id: string;
  processId: string;
  vendorId: string;
  rate: number;
  expectedDays: number;
  calculateExpectedDate: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TypeManufacturingStep {
  id: string;
  recordId: string;
  stepName: string;
  stepType: "VENDOR" | "INHOUSE";
  status: "IN_PROGRESS" | "COMPLETED" | "OPEN";
  plannedQuantity: number;
  startedAt: string;
  completedAt: string | null;
  expectedDaysTook: number;
  expectedDaysTookDate: string;
  maxCompletionLimit: number;
  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;
  isFinished: boolean;
  inhouseProductionRel: InhouseProductionRel | null;
  vendorProductionRel: VendorProductionRel | null;
  productionRecord: ProductionRecord;
}

interface Props {
  data: TypeManufacturingStep[];
}

// ... (Interfaces remain exactly the same as your original code)

const ManufacturingDashboard: React.FC<Props> = ({ data }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    // Increased max-width to allow the table to stretch more on Ultrawide screens
    <div className="w-full max-w-[1600px] mx-auto p-4 md:p-6 space-y-4">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
            Production Pipeline
          </h2>
          <p className="text-xs text-slate-500">
            Real-time manufacturing & vendor tracking
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed">
            <thead className="bg-slate-50/80">
              <tr className="border-b border-slate-200">
                <th className="py-3 px-4 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  Product & Order Details
                </th>
                <th className="w-32 py-3 px-4 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  Source
                </th>
                <th className="w-32 py-3 px-4 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  Quantity
                </th>
                <th className="w-44 py-3 px-4 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  Schedule
                </th>
                <th className="w-24 py-3 px-4 font-bold text-slate-500 text-[10px] uppercase tracking-wider text-center">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((step) => (
                <tr
                  key={step.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  {/* Product & Order */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                        <img
                          src={
                            step.productionRecord.productCatalogueRef.itemPhoto
                              .accessUrl
                          }
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {step.productionRecord.productCatalogueRef.itemName}
                        </p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1 text-[10px] text-indigo-600 font-semibold whitespace-nowrap">
                            <ClipboardList size={10} />
                            {step.productionRecord.purchaseOrderRel.PONumber}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                            <MapPin size={10} />
                            {
                              step.productionRecord.purchaseOrderRel
                                .orderingParty
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Source */}
                  <td className="py-3 px-4">
                    <Badge type={step.stepType} />
                  </td>

                  {/* Quantity */}
                  <td className="py-3 px-4">
                    <div className="text-xs font-bold text-slate-700 tabular-nums whitespace-nowrap">
                      {step.plannedQuantity.toLocaleString()}
                      <span className="ml-1 text-[10px] text-slate-400 font-normal">
                        units
                      </span>
                    </div>
                  </td>

                  {/* Schedule */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-700 flex items-center gap-1.5 tabular-nums">
                        <Calendar size={12} className="text-slate-400" />
                        {formatDate(step.expectedDaysTookDate)}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-medium ml-4">
                        {step.expectedDaysTook}d lead time
                      </span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4">
                    <div className="flex justify-center">
                      <ActionButton
                        id={step.id}
                        icon={<Settings size={14} />}
                        label="Edit"
                        color="emerald"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View (Kept roughly the same but slightly tighter) */}
        <div className="lg:hidden divide-y divide-slate-100">
          {data.map((step) => (
            <div key={step.id} className="p-4 space-y-3">
              {/* ... existing mobile card logic ... */}
              <div className="lg:hidden divide-y divide-slate-100">
                {data.map((step) => (
                  <div key={step.id} className="p-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className="h-12 w-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                          <img
                            src={
                              step.productionRecord.productCatalogueRef
                                .itemPhoto.accessUrl
                            }
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {step.productionRecord.productCatalogueRef.itemName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {step.stepName}
                          </p>
                        </div>
                      </div>
                      <Badge type={step.stepType} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">
                          Purchase Order
                        </p>
                        <p className="text-xs font-semibold text-indigo-700">
                          {step.productionRecord.purchaseOrderRel.PONumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">
                          Quantity
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                          {step.plannedQuantity.toLocaleString()} Units
                        </p>
                      </div>
                      <div className="col-span-2 border-t border-slate-200 pt-2 mt-1">
                        <p className="text-[10px] uppercase text-slate-400 font-bold mb-1">
                          Ordering Party
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {step.productionRecord.purchaseOrderRel.orderingParty}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar size={14} />
                        <span className="text-xs font-medium">
                          {formatDate(step.expectedDaysTookDate)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          to={`/preview-process-breakdown/${step.id}`}
                          className="p-2 text-slate-400 hover:text-emerald-600"
                        >
                          <Settings size={20} />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {data.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
          <Box className="mx-auto text-slate-200 mb-2" size={32} />
          <p className="text-xs text-slate-400">
            No manufacturing processes found.
          </p>
        </div>
      )}
    </div>
  );
};

const Badge = ({ type }: { type: "VENDOR" | "INHOUSE" }) => (
  <div
    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap ${
      type === "VENDOR"
        ? "bg-amber-50 text-amber-700 border-amber-100"
        : "bg-blue-50 text-blue-700 border-blue-100"
    }`}
  >
    {type === "VENDOR" ? <Truck size={10} /> : <Factory size={10} />}
    {type}
  </div>
);

const ActionButton = ({
  id,
  icon,
  label,
  color = "indigo",
}: {
  id: string;
  icon: React.ReactNode;
  label: string;
  color?: string;
}) => (
  <Link
    to={`/preview-process-breakdown/${id}`}
    className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-all border border-transparent
    ${color === "indigo" ? "text-indigo-600 hover:bg-indigo-50" : "text-emerald-600 hover:bg-emerald-50 hover:border-emerald-100"}`}
  >
    {icon}
    {label}
  </Link>
);

export default ManufacturingDashboard;
