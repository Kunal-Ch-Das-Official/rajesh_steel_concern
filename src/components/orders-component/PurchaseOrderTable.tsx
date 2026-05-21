import { Calendar, MapPin, Package, CreditCard, Inbox } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import type { TypePurchaseOrderApiResponse } from "../../types/api-response/TypeApiResponse";
import TimelineProgressBar from "../../utils/ui/timeline-progress-bar/TimelineProgressBar";
import OrderActionTableCard from "./OrderActionTableCard"; // Fixed name match
import { MdRealEstateAgent } from "react-icons/md";

const PurchaseOrderTable = ({
  orders,
  handleOnClick,
}: {
  orders: TypePurchaseOrderApiResponse[];
  handleOnClick: Dispatch<SetStateAction<string | null>>;
}) => {
  const formatCurrency = (value: string | number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value));

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="w-full p-2 md:p-4 bg-slate-50">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="overflow-x-auto lg:overflow-visible">
          {/* Note: lg:overflow-visible allows the dropdown menu to pop out of the table */}
          <table className="w-full border-collapse">
            <thead className="hidden lg:table-header-group">
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="px-6 py-4 text-left font-semibold">
                  Order Details
                </th>
                <th className="px-6 py-4 text-left font-semibold">Timeline</th>
                <th className="px-6 py-4 text-left font-semibold">
                  Financials
                </th>
                <th className="px-6 py-4 text-left font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <div className="flex flex-col items-center">
                      <Inbox className="w-12 h-12 text-slate-300 mb-3" />
                      <p className="text-slate-500 font-medium">
                        No Purchase Orders Found
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const timeline = order.deliveryTimelineDetails || [];
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);

                  const totalQty = timeline.reduce(
                    (acc, curr) => acc + curr.quantity,
                    0,
                  );
                  const mainUnit = timeline[0]?.quantityType || "Units";

                  const upcomingDeliveries = timeline
                    .map((t) => ({ ...t, dDate: new Date(t.deliveryDate) }))
                    .filter((t) => t.dDate >= today)
                    .sort((a, b) => a.dDate.getTime() - b.dDate.getTime());

                  const activeDelivery =
                    upcomingDeliveries.length > 0
                      ? upcomingDeliveries[0]
                      : timeline.sort(
                          (a, b) =>
                            new Date(a.deliveryDate).getTime() -
                            new Date(b.deliveryDate).getTime(),
                        )[timeline.length - 1];

                  const isOverdue =
                    upcomingDeliveries.length === 0 &&
                    order.orderDeliveryStatus !== "DELIVERED";

                  return (
                    <tr
                      key={order.id}
                      className={`flex flex-col lg:table-row p-4 lg:p-0 mb-4 lg:mb-0 rounded-xl lg:rounded-none border lg:border-none shadow-sm lg:shadow-none transition hover:bg-slate-50/80 ${
                        isOverdue
                          ? "bg-rose-50/30 border-rose-100"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      {/* Column 1: Order Details */}
                      <td className="px-0 lg:px-6 py-2 lg:py-4">
                        <div className="flex justify-between items-start lg:block">
                          <div>
                            <div className="font-bold text-slate-900 text-sm">
                              {order.PONumber}
                            </div>
                            <div
                              className="text-sm lg:text-base text-slate-600 font-semibold truncate max-w-[200px]"
                              title={order.itemRelation?.itemName}
                            >
                              {order.itemRelation?.itemName}
                            </div>
                          </div>
                          {/* Action button shows here on mobile only */}
                          <div className="lg:hidden">
                            <OrderActionTableCard
                              order={order}
                              handleOnClick={handleOnClick}
                            />
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} /> {formatDate(order.PODate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <MdRealEstateAgent size={14} />{" "}
                            {order.inspectionAgency || "N/A"}
                          </span>
                        </div>
                      </td>

                      {/* Column 2: Timeline */}
                      <td className="px-0 lg:px-6 py-2 lg:py-4">
                        <div className="grid grid-cols-2 lg:block gap-4">
                          <div>
                            <div className="text-xs font-medium flex items-center text-slate-700">
                              <MapPin
                                size={14}
                                className="mr-1 text-slate-400"
                              />
                              <span>{order.orderingParty.slice(0, 15)}...</span>
                            </div>
                            <div className="text-xs text-slate-500 flex items-center mt-1">
                              <Package
                                size={14}
                                className="mr-1 text-slate-400"
                              />
                              {totalQty.toLocaleString()} {mainUnit}
                            </div>
                          </div>

                          <div className="bg-slate-100 p-2 rounded-lg border border-slate-200 mt-2">
                            <span className="text-[9px] uppercase font-bold text-slate-400 block">
                              {isOverdue ? "Last Delivery" : "Next Target"}
                            </span>
                            <div className="flex items-center justify-between gap-2 mt-0.5">
                              <span
                                className={`text-[11px] font-bold ${isOverdue ? "text-rose-600" : "text-blue-700"}`}
                              >
                                {activeDelivery
                                  ? formatDate(activeDelivery.deliveryDate)
                                  : "N/A"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Column 3: Financials */}
                      <td className="px-0 lg:px-2 py-2 lg:py-4">
                        <div className="flex lg:flex-col items-center lg:items-start justify-between">
                          <div className="text-sm font-bold text-slate-900">
                            {formatCurrency(order.orderValue)}
                          </div>
                          <div className="text-[10px] uppercase text-slate-500 flex items-center">
                            <CreditCard size={12} className="mr-1" />{" "}
                            {order.paymentTerm}
                          </div>
                        </div>
                      </td>

                      {/* Column 4: Status */}
                      <td className="px-0 lg:px-6 py-2 lg:py-4">
                        <div className="w-full max-w-xs">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">
                              Progress
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${order.orderDeliveryStatus === "DELIVERED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                            >
                              {order.orderDeliveryStatus}
                            </span>
                          </div>
                          <TimelineProgressBar
                            startDate={order.PODate}
                            timelineDays={Math.ceil(
                              (new Date(
                                timeline[timeline.length - 1]?.deliveryDate,
                              ).getTime() -
                                new Date(order.PODate).getTime()) /
                                (1000 * 3600 * 24),
                            )}
                            isCompleted={order.currentStatus === "COMPLETED"}
                          />
                        </div>
                      </td>

                      {/* Column 5: Actions (Desktop Only) */}
                      <td className="hidden lg:table-cell px-6 py-4 text-right">
                        <OrderActionTableCard
                          order={order}
                          handleOnClick={handleOnClick}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PurchaseOrderTable;
