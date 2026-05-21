import React from "react";
import {
  Package,
  Truck,
  CreditCard,
  Hash,
  MapPin,
  Activity,
  AlertCircle,
  Gavel,
  ExternalLink,
  Calendar,
} from "lucide-react";
import type { TypePurchaseOrderDetailsResponse } from "../../types/api-response/TypeApiResponse";
import OrderActionMenuCard from "../../utils/ui/cards/OrderActionMenuCard";
import InspectionCallList from "./inspection/InspectionCallList";

interface PurchaseOrderProps {
  apiResponse: TypePurchaseOrderDetailsResponse;
}

const PurchaseOrderPreview: React.FC<PurchaseOrderProps> = ({
  apiResponse,
}) => {
  const {
    orderingParty,
    PONumber,
    PODate,
    orderWeight,
    orderValue,
    currentStatus,
    orderDeliveryStatus,
    duePayment,
    itemRelation,
    purchaseOrderDocs,
    letterOfAcceptance,
    tenderRelation,
    deliveryTimelineDetails, // New field from API
  } = apiResponse;

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-600 border-amber-200",
    COMPLETED: "bg-emerald-50 text-emerald-600 border-emerald-200",
    CANCELED: "bg-rose-50 text-rose-600 border-rose-200",
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-10 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* --- CLEAN HEADER --- */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="text-lg font-bold tracking-widest text-indigo-600 
              uppercase bg-indigo-50 px-2 py-0.5 rounded"
              >
                {orderingParty}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${statusColors[currentStatus] || "bg-slate-100 text-slate-500 border-slate-400"}`}
              >
                {currentStatus}
              </span>
            </div>
            <h1 className="text-2xl font-semibold text-slate-800 flex items-center gap-2">
              Order {PONumber}
              <span className="text-sm font-medium text-slate-400 border-l pl-2 border-slate-200">
                Issued {formatDate(PODate)}
              </span>
            </h1>
          </div>

          <div className="flex gap-3 items-center">
            <OrderActionMenuCard
              order={{
                id: apiResponse.id,
                currentStatus: apiResponse.currentStatus,
                orderDeliveryStatus: apiResponse.orderDeliveryStatus,
                inspectionAgency: apiResponse.inspectionAgency,
                inspectionCall: apiResponse.inspectionCall,
              }}
              handleOnClick={(id) => console.log(id)}
            />
            {purchaseOrderDocs && (
              <a
                href={purchaseOrderDocs.accessUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition-all text-sm font-medium"
              >
                PO <ExternalLink size={14} />
              </a>
            )}
            {letterOfAcceptance && (
              <a
                href={letterOfAcceptance.accessUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition-all text-sm font-medium"
              >
                LOA <ExternalLink size={14} />
              </a>
            )}
          </div>
        </header>

        {apiResponse.inspectionCall.length > 0 && (
          <InspectionCallList
            orderId={apiResponse.id}
            data={apiResponse.inspectionCall}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* --- LEFT COLUMN --- */}
          <div className="lg:col-span-2 space-y-6">
            {/* Item Card */}
            <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-50 bg-slate-50/30 flex items-center gap-2">
                <Package size={18} className="text-indigo-500" />
                <h2 className="font-bold text-slate-700 text-sm uppercase tracking-tight">
                  Item Specification
                </h2>
              </div>
              <div className="p-6 flex flex-col md:flex-row gap-8">
                {itemRelation?.itemPhoto?.accessUrl && (
                  <img
                    src={itemRelation.itemPhoto.accessUrl}
                    alt="Product"
                    className="w-full md:w-40 h-40 object-cover rounded-xl border border-slate-100 shadow-sm"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-800 mb-3">
                    {itemRelation?.itemName}
                  </h3>
                  <div className="grid grid-cols-2 gap-8 mb-4">
                    <InfoBlock
                      label="Measurement"
                      value={itemRelation?.itemMeasurement}
                    />
                    <InfoBlock label="Ordering Party" value={orderingParty} />
                  </div>
                  <div
                    className="text-sm text-slate-500 leading-relaxed italic border-t border-slate-100 pt-4 prose prose-slate max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: itemRelation?.itemDescription || "",
                    }}
                  />
                </div>
              </div>
            </section>

            {/* Logistics & Timeline */}
            <div className="grid grid-cols-1 gap-6">
              <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="flex items-center gap-2 font-bold text-slate-700 text-sm mb-5 uppercase tracking-tight">
                  <Truck size={16} className="text-indigo-500" /> Delivery
                  Timeline & Destinations
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-widest text-slate-400 border-b border-slate-100">
                        <th className="pb-3 font-bold">Consignee/Location</th>
                        <th className="pb-3 font-bold text-center">Quantity</th>
                        <th className="pb-3 font-bold text-right">
                          Delivery Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {deliveryTimelineDetails?.map((item) => (
                        <tr key={item.id} className="group">
                          <td className="py-4 pr-4">
                            <div className="flex items-start gap-3">
                              <MapPin
                                size={14}
                                className="text-slate-300 mt-1"
                              />
                              <div>
                                <p className="text-sm font-semibold text-slate-700">
                                  {item.location}
                                </p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">
                                  {item.state}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-center">
                            <span className="text-sm font-bold text-slate-800">
                              {item.quantity} {item.quantityType}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <div className="flex items-center justify-end gap-2 text-indigo-600">
                              <Calendar size={14} />
                              <span className="text-sm font-bold">
                                {formatDate(item.deliveryDate)}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>

          {/* --- RIGHT COLUMN --- */}
          <div className="space-y-6">
            {/* Financial Card */}
            <section className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden">
              <div className="absolute -top-4 -right-4 opacity-10 rotate-12">
                <CreditCard size={120} />
              </div>

              <div className="relative z-10">
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">
                  Total Value
                </p>
                <div className="text-3xl font-bold mb-6 text-white tracking-tight">
                  ₹{Number(orderValue).toLocaleString("en-IN")}
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2.5 border-b border-white/10">
                    <span className="text-slate-400 text-xs font-medium">
                      Due Payment
                    </span>
                    <span className="font-bold text-emerald-400">
                      ₹{Number(duePayment).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-white/10">
                    <span className="text-slate-400 text-xs font-medium">
                      Security Deposit
                    </span>
                    <span className="font-bold text-slate-200">
                      ₹
                      {Number(apiResponse.securityDeposit || 0).toLocaleString(
                        "en-IN",
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-white/10">
                    <span className="text-slate-400 text-xs font-medium">
                      Total Weight
                    </span>
                    <span className="font-bold text-slate-200">
                      {orderWeight} KG
                    </span>
                  </div>

                  <div className="pt-2">
                    <p className="text-indigo-400 text-[9px] font-black uppercase mb-1 tracking-tighter">
                      Payment Term
                    </p>
                    <p className="text-sm italic text-slate-300 leading-snug">
                      "{apiResponse.paymentTerm}"
                    </p>
                  </div>

                  <div className="pt-4 mt-2 border-t border-white/10">
                    <div className="flex items-center gap-2 text-indigo-400 text-[9px] font-black uppercase">
                      <Activity size={12} /> Inspection Agency
                    </div>
                    <p className="mt-1 text-lg font-bold text-white">
                      {apiResponse.inspectionAgency}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Tender Info */}
            {tenderRelation && (
              <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 text-slate-700 font-bold text-sm mb-4 uppercase tracking-tight">
                  <Gavel size={16} className="text-indigo-500" /> Tender Details
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">
                      Tender No.
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      {tenderRelation.tenderNo}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">
                      Date
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      {formatDate(String(tenderRelation.tenderDate))}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Admin Info */}
            <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                    <Hash size={14} />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">
                      PO Number
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      {PONumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                    <AlertCircle size={14} />
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">
                      Delivery Status
                    </p>
                    <p className="text-sm font-semibold text-indigo-600">
                      {orderDeliveryStatus}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoBlock = ({ label, value }: { label: string; value?: string }) => (
  <div>
    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight mb-0.5">
      {label}
    </p>
    <p className="text-slate-700 font-semibold text-sm">{value || "N/A"}</p>
  </div>
);

export default PurchaseOrderPreview;
