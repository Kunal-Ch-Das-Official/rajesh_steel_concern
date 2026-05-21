import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import { LuArrowRight, LuWarehouse } from "react-icons/lu";

import apiUrl from "../../../apis/apiUrl";
import envConfig from "../../../config/envConfig";
import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
import ProductionProcessStartForm from "../../../components/productions/production-process/ProductionProcessStartForm";
import type { SelectedItem } from "../../../components/raw-materials/FetchPurchaseRecordByRecordId";
import { LucideLoader2 } from "lucide-react";

const NewProductionProcess = () => {
  const navigate = useNavigate();
  const { consigneeWiseProductionId, purchaseOrderId } = useParams<{
    consigneeWiseProductionId: string;
    purchaseOrderId: string;
  }>();

  const [siteStock, setSiteStock] = useState<any[]>([]);
  const [globalPurchases, setGlobalPurchases] = useState<any[]>([]);
  const [completedProcesses, setCompletedProcesses] = useState<any[]>([]);
  const [recordMetaData, setRecordMetaData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState<string | null>(null);

  const [productionType, setProductionType] = useState<string>("FULL_PRODUCTION");
  const [selectedPreviousProcessId, setSelectedPreviousProcessId] = useState<string>("");
  const [totalPartProductionStage, setTotalPartProductionStage] = useState<number>(0);
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);

  const [stepType, setStepType] = useState<string>("");
  const [expectedDaysRequired, setExpectedDaysRequired] = useState<number>(0);
  const [targetedQty, setTargetedQty] = useState<number>(0);
  const [processStartedAt, setProcessStartedAt] = useState<Date | null>(new Date());
  const [processName, setProcessName] = useState<string>("");

const fetchData = useCallback(async () => {
  if (!consigneeWiseProductionId || !purchaseOrderId) return;
  setLoading(true);
  try {
    // 1. Fetch the basics first
    const [stockRes, remainderRes, globalRes] = await Promise.all([
      apiUrl.get(`${envConfig.FETCH_PROCESS_ASSIGN_STOCK_URL}/${consigneeWiseProductionId}`, { withCredentials: true }),
      apiUrl.get(`${envConfig.FETCH_PRODUCTION_RECORD_REMAINDER_URL}/${consigneeWiseProductionId}`, { withCredentials: true }),
      apiUrl.get(`${envConfig.FETCH_RAW_PURCHASE_URL}/${purchaseOrderId}`, { withCredentials: true }),
    ]);

    setSiteStock(stockRes.data || []);
    setGlobalPurchases(globalRes.data || []);
    setRecordMetaData(remainderRes.data);

    if (remainderRes.data) {
      setTargetedQty(remainderRes.data.remainingQtyNos || 0);
      setExpectedDaysRequired(remainderRes.data.remainingTimeline || 0);
    }

    // 2. Fetch completed processes separately to handle the 404 gracefully
    try {
      const completedRes = await apiUrl.get(
        `${envConfig.FETCH_PRODUCTION_PROCESS_BY_RECORD_URL}/${consigneeWiseProductionId}`, 
        { withCredentials: true }
      );
      // Filter for processes that are actually finished
      const filtered = completedRes.data?.filter((p: any) => p.isFinished === true) || [];
      setCompletedProcesses(filtered);
    } catch (err: any) {
      if (err.response && err.response.status === 404) {
        // If 404, it just means this is the FIRST process. Keep it empty.
        setCompletedProcesses([]);
      } else {
        console.error("Error fetching stages:", err);
      }
    }

  } catch (error) {
    InternalErrorRes(error);
  } finally {
    setLoading(false);
  }
}, [consigneeWiseProductionId, purchaseOrderId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAssignToSite = async (rawPurchaseId: string, maxAvailable: number) => {
    const qtyInput = window.prompt(`Quantity to pull into Site Inventory? (Max: ${maxAvailable})`);
    if (!qtyInput) return;
    const allocatedQty = Number(qtyInput);
    if (allocatedQty <= 0 || allocatedQty > maxAvailable) {
      toast.error("Invalid quantity.");
      return;
    }

    setIsAssigning(rawPurchaseId);
    try {
      await apiUrl.post(`${envConfig.ALLOCATE_RAW_MATERIAL_TO_PROCESS_URL}/${consigneeWiseProductionId}/${rawPurchaseId}`, { allocatedQty }, { withCredentials: true });
      toast.success("Assigned to Site Stock");
      fetchData();
    } catch (error) {
      InternalErrorRes(error);
    } finally {
      setIsAssigning(null);
    }
  };

  const handleStartProductionProcess = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedPreviousProcessId && selectedItems.length === 0) {
      toast.error("Please select raw materials for the initial stage.");
      return;
    }

    const payload = {
      processName,
      expectedDaysRequire: expectedDaysRequired,
      stepType,
      startedAt: processStartedAt,
      plannedQuantity: targetedQty,
      productionType,
      previousProcessId: selectedPreviousProcessId || null,
      totalPhase: totalPartProductionStage,
      selectedRawGoods: !selectedPreviousProcessId ? selectedItems.map((item) => ({
        id: item.id,
        quantity: item.quantity,
      })) : [],
    };

    try {
      await apiUrl.post(`${envConfig.START_PRODUCTION_PROCESS_URL}/${consigneeWiseProductionId}`, payload, { withCredentials: true });
      toast.success(selectedPreviousProcessId ? "Chain continued & previous stage auto-completed!" : "Initial process launched!");
      navigate(`/manage-production-process/${consigneeWiseProductionId}`);
    } catch (error) {
      InternalErrorRes(error);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-bold text-indigo-600">Syncing with Factory Backend...</div>;

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-24 font-sans">
      <PrivateBreadCrumb pageTitle="Initialize Production" pageMeta={[{ pageName: "Hub", pageUrl: "/manage-production-records" }, { pageName: "New Process", pageUrl: "" }]} />

      <div className="max-w-7xl mx-auto px-6 mt-10 space-y-12">
        {!selectedPreviousProcessId && (
          <section className="animate-in fade-in duration-500">
            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
              <LuWarehouse /> GLOBAL PO INVENTORY
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {globalPurchases.filter((p) => p.quantity > 0).map((item) => (
                <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">{item.rawMaterial?.itemName}</p>
                    <p className="text-2xl font-black">{item.quantity} <span className="text-sm font-normal text-slate-400">pcs</span></p>
                  </div>
                  <button onClick={() => handleAssignToSite(item.id, item.quantity)} disabled={isAssigning === item.id} className="bg-slate-900 text-white p-3 rounded-xl hover:bg-indigo-600 transition-colors">
                    {isAssigning === item.id ? <LucideLoader2 className="animate-spin" /> : <LuArrowRight />}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <ProductionProcessStartForm
          data={siteStock}
          completedProcesses={completedProcesses}
          selectedPreviousProcessId={selectedPreviousProcessId}
          setSelectedPreviousProcessId={setSelectedPreviousProcessId}
          {...{
            stepType, setStepType,
            processStartedAt, setProcessStartedAt,
            expectedDaysRequired, setExpectedDaysRequired,
            targetedQty, setTargetedQty,
            handleStartProductionProcess,
            selectedItems, setSelectedItems,
            recordMetaData, setProcessName,
            setProductionType, productionType,
            setTotalPartProductionStage
          }}
        />
      </div>
    </main>
  );
};

export default NewProductionProcess;