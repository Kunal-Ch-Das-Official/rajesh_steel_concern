import React from "react";
import {
  Package,
  FileText,
  ShoppingBag,
  MapPin,
  ArrowRightLeft,
  ChevronRight,
  Plus,
  Compass,
  Zap,
  Calendar,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router";
import { MdManageHistory, MdOutlinePostAdd } from "react-icons/md";
import KeyMileStone from "./KeyMileStone";
import type { TypeProductionRecordDetailsResponse } from "../../types/api-response/TypeApiResponse";

const PreviewProductionRecordComp: React.FC<{
  data: TypeProductionRecordDetailsResponse;
}> = ({ data }) => {
  const formatDate = (dateStr: string | Date | null) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  /* ------------------------- DATA LOGIC ------------------------- */
  const purchasedItems = data.purchaseOrderRel?.rawMaterialPurchase || [];
  const purchasedMaterialIds = new Set(
    purchasedItems.map((p: any) => p.rawMaterialId),
  );

  const masterRawMaterialsList =
    data.purchaseOrderRel?.tenderRelation?.costings?.flatMap(
      (costing: any) =>
        costing.rawCostingData?.flatMap((rcd: any) => rcd.rawMaterials) || [],
    ) || [];

  const notPurchasedYet = Array.from(
    masterRawMaterialsList
      .filter((rm: any) => rm && !purchasedMaterialIds.has(rm.id))
      .reduce((map: any, item: any) => map.set(item.id, item), new Map())
      .values(),
  );

  const availableToAllocate = purchasedItems.filter((p: any) => {
    const totalAssigned = data.consigneeWiseProductionRecord.reduce(
      (acc, curr) => {
        const assignedInConsignee =
          curr.processAssignStock
            ?.filter((as) => as.rawMaterialId === p.rawMaterialId)
            .reduce((sum, item) => sum + item.availableQtyNos, 0) || 0;
        return acc + assignedInConsignee;
      },
      0,
    );
    return p.quantity > totalAssigned;
  });

  const activeConsigneeIds = data.consigneeWiseProductionRecord.map(
    (c) => c.consigneeId,
  );
  const unassignedConsignees =
    data.purchaseOrderRel?.deliveryTimelineDetails?.filter(
      (poItem: any) => !activeConsigneeIds.includes(poItem.consigneeId),
    ) || [];

  console.log("unassignedConsignees", unassignedConsignees);
  const targetDeliveryDate =
    data.purchaseOrderRel?.deliveryTimelineDetails?.[0]?.deliveryDate ||
    data.consigneeWiseProductionRecord?.[0]?.deliveryDate ||
    null;

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans antialiased text-slate-900 selection:bg-indigo-100">
      {/* Top Utility Bar */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            <Layers size={16} />
            <span>Production Hub</span>
            <ChevronRight size={14} className="text-slate-300" />
            <span className="text-slate-900">Batch details</span>
          </div>
          {data.purchaseOrderRel?.purchaseOrderDocs && (
            <a
              href={data.purchaseOrderRel.purchaseOrderDocs.accessUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              <FileText size={16} /> View PO Document
            </a>
          )}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-10">
        {/* --- HEADER SECTION --- */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase rounded tracking-wider border border-indigo-100">
                  Live Production
                </span>
                <span className="text-slate-400 text-sm font-medium">
                  PO #{data.purchaseOrderRel?.PONumber}
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-700 w-full lg:max-w-[400px] flex flex-wrap">
                {data.productCatalogueRef?.itemName}
              </h1>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-8">
              <div className="pr-8 md:border-r border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Order Value
                </p>
                <p className="text-xl font-bold">
                  ₹{Number(data.purchaseOrderRel?.orderValue).toLocaleString()}
                </p>
              </div>
              <div className="pr-8 md:border-r border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Total Qty
                </p>
                <p className="text-xl font-bold">
                  {data.purchaseOrderRel?.orderWeight}{" "}
                  <span className="text-sm font-medium text-slate-500 uppercase">
                    Kg
                  </span>
                </p>
              </div>
              <div className="hidden sm:block">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Batch ID
                </p>
                <p className="text-xl font-bold text-slate-600">
                  #{data.id?.split("-")[0]}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-12">
            {/* --- INVENTORY SECTION --- */}
            <section>
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                  <ShoppingBag size={18} className="text-indigo-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  Inventory Status
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Available Stock */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="text-xs font-bold text-emerald-600 mb-4 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    IN-STOCK READY
                  </h3>
                  <div className="space-y-2">
                    {purchasedItems.length > 0 ? (
                      purchasedItems.map((p: any) => (
                        <div
                          key={p.id}
                          className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100"
                        >
                          <span className="text-sm font-medium text-slate-700">
                            {p.rawMaterial?.itemName}
                          </span>
                          <span className="text-xs font-bold text-slate-900">
                            {p.quantity} {p.rawMaterial?.unitType}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400 italic">
                        No materials purchased yet
                      </p>
                    )}
                  </div>
                </div>

                {/* Procurement Gap */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="text-xs font-bold text-rose-500 mb-4 flex items-center gap-1.5">
                    <Zap size={14} /> SHORTFALL ALERT
                  </h3>
                  <div className="space-y-2">
                    {notPurchasedYet.map((rm: any) => (
                      <div
                        key={rm.id}
                        className="flex justify-between items-center p-3 bg-rose-50/30 rounded-xl border border-rose-100/50 group"
                      >
                        <span className="text-sm font-medium text-slate-700">
                          {rm.itemName}
                        </span>
                        <Link
                          to={`/purchase-raw-material/${rm.id}/${data.purchaseOrderId}`}
                          className="text-[10px] font-bold text-rose-600 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ORDER NOW <ArrowUpRight size={12} />
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* --- CONSIGNEE SECTION --- */}
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                  <MapPin size={18} className="text-indigo-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">
                  Production Sites
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {data.consigneeWiseProductionRecord.map((c) => {
                  return (
                    <div
                      key={c.id}
                      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/5"
                    >
                      <div className="p-6 md:p-8">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                          <div className="flex-1 space-y-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-xl font-bold text-slate-900">
                                  {c.location}
                                </h3>
                                <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded">
                                  ID: {c.id?.slice(-4)}
                                </span>
                              </div>
                              <div className="flex gap-4 items-center text-sm text-slate-500">
                                <div className="flex items-center gap-1.5">
                                  <Calendar size={14} />{" "}
                                  {formatDate(c.deliveryDate)}
                                </div>
                                <div className="flex items-center gap-1.5 font-semibold text-indigo-600">
                                  <Package size={14} /> {c.quantity}{" "}
                                  {c.quantityType}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Fixed Button Group Container */}
                          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                            <Link
                              to={`/start-production-process/${c.id}/${data?.purchaseOrderId || ""}`}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm shadow-md shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
                            >
                              <MdOutlinePostAdd size={18} />
                              <span>Setup Workflow</span>
                            </Link>

                            {c.processes && c.processes.length > 0 && (
                              <Link
                                to={`/manage-production-process/${c.id}`}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-indigo-600 border border-indigo-600 bg-white font-semibold text-sm shadow-md shadow-indigo-100 hover:bg-indigo-50 hover:-translate-y-0.5 transition-all"
                              >
                                <MdManageHistory size={18} />
                                <span>Manage Execution</span>
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Allocation Alert */}
                        {availableToAllocate.length > 0 && (
                          <div className="mt-6 flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-100">
                            <div className="flex items-center gap-3">
                              <Compass size={16} className="text-amber-600" />
                              <span className="text-xs font-semibold text-amber-800 uppercase tracking-tight">
                                Available Surplus for allocation
                              </span>
                            </div>
                            <div className="hidden sm:flex gap-2">
                              {availableToAllocate
                                .slice(0, 2)
                                .map((item: any) => (
                                  <span
                                    key={item.id}
                                    className="text-[10px] font-bold text-amber-600 bg-white px-2 py-0.5 rounded border border-amber-200"
                                  >
                                    {item.rawMaterial?.itemName}
                                  </span>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Empty State / Add New */}
                {unassignedConsignees.map((uc: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row items-center justify-between p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 flex items-center justify-center bg-white rounded-full text-slate-400 border border-slate-200">
                        <Plus size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">
                          {uc.location}
                        </h4>
                        <p className="text-xs text-slate-500">
                          Unassigned PO Target: {uc.quantity} {uc.quantityType}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/add-consignee-to-production/${uc.consigneeId}/${data.id}?metaInfo=${encodeURIComponent(JSON.stringify(uc))}`}
                      className="w-full sm:w-auto px-6 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-900 hover:text-white transition-all shadow-sm text-center"
                    >
                      Initialize Site
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* --- SIDEBAR --- */}
          <aside className="lg:col-span-4 sticky top-24">
            <div className="space-y-8">
              {/* Timeline Overview */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <div className="w-1 h-4 bg-indigo-600 rounded-full" />
                  Milestone Progress
                </h3>
                <KeyMileStone
                  startDate={data.createdAt}
                  endDate={null}
                  calculatedTimelineDate={String(targetDeliveryDate)}
                  totalStages={0}
                  processes={[]}
                />
              </div>

              {/* Logistics Context */}
              <div className="bg-indigo-900 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200">
                <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-4">
                  Logistics Summary
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-indigo-400 text-sm">
                      Inspection Agency
                    </span>
                    <span className="text-sm font-semibold">
                      {data.purchaseOrderRel?.inspectionAgency || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-indigo-400 text-sm">
                      Material Weight
                    </span>
                    <span className="text-sm font-semibold">
                      {data.purchaseOrderRel?.orderWeight} KG
                    </span>
                  </div>
                  <div className="pt-4 border-t border-indigo-800">
                    <div className="flex items-center gap-2 text-[10px] text-indigo-400 font-bold uppercase mb-1">
                      <ArrowRightLeft size={12} /> Global Transferable Stock
                    </div>
                    <p className="text-xl font-bold">
                      1,240{" "}
                      <span className="text-xs font-medium opacity-60">
                        Units Available
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PreviewProductionRecordComp;
