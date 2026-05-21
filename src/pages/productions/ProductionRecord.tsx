import React, { useCallback, useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Calendar } from "primereact/calendar";
import {
  LuSaveAll,
  LuClipboardList,
  LuMapPin,
  LuSearchX,
} from "react-icons/lu";
import { LucideCheckCircle2, Package, ShoppingCart } from "lucide-react";

// Internal Utils/Components
import ThemeBtn from "../../utils/ui/buttons/ThemeBtn";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import MaterialDataCard from "./MaterialDataCard";
import type { RawMaterialPurchaseRecord } from "../../types/api-response/TypeApiResponse";
import type { TypeDeliveryTimelineDetails } from "../../components/orders-component/PurchaseOrderForm";

// Types from original for Material Logic
export interface TypeAllRawMaterials {
  id: string;
  itemName: string;
  ratePerKg: number;
  weightPerPcs: number;
}

interface ConsigneeFormState extends TypeDeliveryTimelineDetails {
  startDate: Date | null;
  deliveryDate: Date | null;
  isSelected: boolean;
}

const ProductionRecord: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const [orderedItemName, setOrderedItemName] = useState<string>("");
  // State
  const [rawMaterialRecord, setRawMaterialRecord] = useState<
    RawMaterialPurchaseRecord[]
  >([]);
  const [rawMaterialData, setRawMaterialData] = useState<TypeAllRawMaterials[]>(
    [],
  );
  const [consigneeFormList, setConsigneeFormList] = useState<
    ConsigneeFormState[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  // FEATURE: Filter out materials already in inventory
  const availableRawMaterials = useMemo(() => {
    const stagedMaterialIds = new Set(
      rawMaterialRecord.map((m) => m.rawMaterialId),
    );
    return rawMaterialData.filter((item) => !stagedMaterialIds.has(item.id));
  }, [rawMaterialData, rawMaterialRecord]);

  const fetchOrderData = useCallback(async () => {
    if (!orderId) return;
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_PURCHASE_ORDER_URL}/${orderId}`,
        {
          withCredentials: true,
        },
      );

      const po = response.data;
      setOrderedItemName(po.itemRelation.itemName);
      // 1. Set Inventory Records
      setRawMaterialRecord(po.rawMaterialPurchase || []);

      // 2. Extract unique raw materials from approved costings
      const materialsList: TypeAllRawMaterials[] = [];
      po.tenderRelation?.costings?.forEach((costing: any) => {
        if (costing.isApproved) {
          costing.rawCostingData?.forEach((item: any) => {
            if (item.rawMaterials) materialsList.push(...item.rawMaterials);
          });
        }
      });
      const uniqueMaterials = Array.from(
        new Map(materialsList.map((m) => [m.id, m])).values(),
      );
      setRawMaterialData(uniqueMaterials);

      // 3. Initialize Consignee List
      const initialConsignees = (po.deliveryTimelineDetails || []).map(
        (dt: any) => {
          let defaultDelivery = dt.deliveryDate
            ? new Date(dt.deliveryDate)
            : new Date();
          if (!dt.deliveryDate) {
            const period = Number(po.deliveryPeriod) || 0;
            defaultDelivery.setDate(defaultDelivery.getDate() + period);
          }

          return {
            ...dt,
            startDate: new Date(),
            deliveryDate: defaultDelivery,
            expectedProductionStages: 0,
            isSelected: false,
          };
        },
      );
      setConsigneeFormList(initialConsignees);
    } catch (error) {
      InternalErrorRes(error);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  const toggleConsignee = (id: string) => {
    setConsigneeFormList((prev) =>
      prev.map((c) =>
        c.consigneeId === id ? { ...c, isSelected: !c.isSelected } : c,
      ),
    );
  };

  const updateConsigneeField = (
    id: string,
    field: keyof ConsigneeFormState,
    value: any,
  ) => {
    setConsigneeFormList((prev) =>
      prev.map((c) => (c.consigneeId === id ? { ...c, [field]: value } : c)),
    );
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();

    // Filter only the selected consignees
    const selectedConsignees = consigneeFormList.filter((c) => c.isSelected);

    // LOGIC: Check if at least one raw material has been purchased
    if (rawMaterialRecord.length === 0) {
      return toast.warn(
        "At least one raw material must be purchased before starting production.",
      );
    }

    // LOGIC: Check if at least one consignee is selected
    if (selectedConsignees.length === 0) {
      return toast.warn("Please select at least one consignee location.");
    }

    // Validation for selected items only
    const isInvalid = selectedConsignees.some(
      (c) => !c.startDate || !c.deliveryDate,
    );

    if (isInvalid) {
      return toast.warn(
        "Ensure all selected locations have valid dates and at least 1 production phase.",
      );
    }

    setIsLoading(true);
    const consigneeDetails = selectedConsignees.map((c) => ({
      consigneeId: c.consigneeId,
      location: c.location,
      quantity: Number(c.quantity),
      quantityType: c.quantityType,
      startDate: c.startDate!.toISOString(),
      deliveryDate: c.deliveryDate!.toISOString(),
      state: c.state,
      rate: Number(c.rate) || 0,
    }));

    try {
      const response = await apiUrl.post(
        `${envConfig.CREATE_PRODUCTION_RECORD_URL}/${orderId}`,
        { consigneeDetails },
        { withCredentials: true },
      );
      if (response.data) {
        toast.success("Production record initiated successfully.");
        navigate("/manage-production-records");
      }
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      <PrivateBreadCrumb
        pageMeta={[
          { pageName: "Orders", pageUrl: "/manage-purchase-orders" },
          { pageName: "Initialize Production", pageUrl: "#" },
        ]}
        pageTitle=""
      />

      <main className="container mx-auto px-4 py-8">
        <form
          onSubmit={handleCreateRecord}
          className="max-w-6xl mx-auto space-y-8"
        >
          {/* Header */}
          <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl border border-slate-800">
            <div className="flex items-center gap-3 mb-2">
              <LuClipboardList className="text-indigo-400 text-2xl" />
              <h4 className="text-2xl font-bold tracking-tight">
                Initialize Production Record
              </h4>
            </div>
            <p className="text-slate-400 text-sm font-mono flex items-center gap-2">
              <span className="text-indigo-500 font-bold">PO REF:</span> #
              {orderId?.slice(-8).toUpperCase()}
            </p>
          </div>

          {/* Required Raw Materials Section */}
          <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
              <h5 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <ShoppingCart size={16} className="text-indigo-500" /> Required
                Raw Materials
              </h5>
              {availableRawMaterials.length > 0 && (
                <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-1 rounded-full font-bold">
                  {availableRawMaterials.length} Items Pending Purchase
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-8 py-4">Material Name</th>
                    <th className="px-8 py-4 text-center">Unit Specs</th>
                    <th className="px-8 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {availableRawMaterials.length > 0 ? (
                    availableRawMaterials.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50 transition-colors group"
                      >
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                            <Package className="w-4 h-4 text-slate-400" />{" "}
                            {item.itemName}
                          </div>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <span className="text-xs font-mono text-slate-500">
                            {item.weightPerPcs}kg @ ₹{item.ratePerKg}/kg
                          </span>
                        </td>
                        <td className="px-8 py-4 text-right">
                          <Link
                            to={`/purchase-raw-material/${item.id}/${orderId}`}
                            className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-600 hover:text-white transition-all"
                          >
                            Purchase <ShoppingCart size={14} />
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-8 py-10 text-center opacity-40"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <LuSearchX size={32} />
                          <p className="text-xs font-medium">
                            All required materials are in inventory.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Consignee Section */}
          <section className="space-y-4">
            <h5 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2 px-2">
              <LuMapPin className="text-indigo-500" /> Consignee Specific
              Schedule
            </h5>
            <div className="grid gap-4">
              {consigneeFormList.map((consignee) => (
                <div
                  key={consignee.consigneeId}
                  className={`bg-white rounded-3xl border-2 transition-all duration-300 ${
                    consignee.isSelected
                      ? "border-indigo-500 shadow-lg shadow-indigo-100"
                      : "border-slate-200 opacity-80"
                  }`}
                >
                  <div className="p-6">
                    <div className={`flex flex-col gap-4`}>
                      {/* TOP ROW: Selection Toggle & Info */}
                      <div
                        className="flex items-center justify-between border-b border-transparent data-[selected=true]:border-slate-100 data-[selected=true]:pb-4"
                        data-selected={consignee.isSelected}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            onClick={() =>
                              toggleConsignee(consignee.consigneeId)
                            }
                            className={`cursor-pointer w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${
                              consignee.isSelected
                                ? "bg-indigo-600 border-indigo-600 text-white"
                                : "border-slate-300 hover:border-indigo-400"
                            }`}
                          >
                            {consignee.isSelected && (
                              <LucideCheckCircle2 size={16} />
                            )}
                          </div>
                          <div>
                            <h6 className="font-bold text-slate-800 leading-none">
                              {consignee.location}{" "}
                              <span className="text-[10px] text-slate-400 uppercase font-medium">
                                ({consignee.state})
                              </span>
                            </h6>
                            <p className="text-xs text-slate-500 mt-1">
                              Allocation:{" "}
                              <span className="text-indigo-600 font-black">
                                {consignee.quantity} {consignee.quantityType}
                              </span>
                            </p>
                            <p className="text-[11px] max-w-[300px] flex flex-wrap text-blue-600 mt-2">
                              {orderedItemName}
                            </p>
                          </div>
                        </div>

                        {consignee.isSelected && (
                          <span className="hidden sm:block text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md uppercase tracking-wider">
                            Scheduling Active
                          </span>
                        )}
                      </div>

                      {/* BOTTOM ROW: Inputs */}
                      {consignee.isSelected && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/80 p-5 rounded-2xl border border-slate-100 animate-in fade-in slide-in-from-top-2">
                          <div className="w-full mt-0 md:mt-[7px]">
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                              Start Date{" "}
                              <span className="text-rose-500">*</span>
                            </label>
                            <Calendar
                              value={consignee.startDate}
                              onChange={(e) =>
                                updateConsigneeField(
                                  consignee.consigneeId,
                                  "startDate",
                                  e.value,
                                )
                              }
                              showIcon
                              dateFormat="dd/mm/yy"
                              placeholder="Select Date"
                              className="w-full"
                            />
                          </div>

                          <div className="w-full mt-0 md:mt-[7px]">
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                              Date of Work{" "}
                              <span className="text-rose-500">*</span>
                            </label>
                            <Calendar
                              value={consignee.deliveryDate}
                              onChange={(e) =>
                                updateConsigneeField(
                                  consignee.consigneeId,
                                  "deliveryDate",
                                  e.value,
                                )
                              }
                              showIcon
                              dateFormat="dd/mm/yy"
                              placeholder="Select Date"
                              className="w-full"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Materials Preview (Inventory) */}
          <section className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            <h5 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <Package size={16} /> Inventory Overview (Purchased Items)
            </h5>
            <div className="flex flex-wrap gap-4">
              {rawMaterialRecord.length > 0 ? (
                rawMaterialRecord.map((material, idx) => (
                  <MaterialDataCard key={idx} record={material} />
                ))
              ) : (
                <div className="w-full py-6 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                  <p className="text-xs text-slate-400 italic">
                    No materials purchased yet. At least one purchase is
                    required to start production.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Submission */}
          <div className="flex justify-end pt-6">
            <ThemeBtn
              btnType="submit"
              btnText={isLoading ? "Processing..." : "Start Production"}
              iconsLogo={<LuSaveAll />}
              isDisable={
                isLoading ||
                !consigneeFormList.some((c) => c.isSelected) ||
                rawMaterialRecord.length === 0
              }
            />
          </div>
        </form>
      </main>
    </div>
  );
};

export default ProductionRecord;
