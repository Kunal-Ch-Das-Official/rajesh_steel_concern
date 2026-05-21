import { LuSaveAll, LuLayers, LuShieldCheck, LuHistory } from "react-icons/lu";
import NumberInput from "../../../utils/ui/form-utils/inputs/NumberInput";
import TextInput from "../../../utils/ui/form-utils/inputs/TextInput";
import Option from "../../../utils/ui/form-utils/options/Option";
import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";
import FetchPurchaseRecordByRecordId from "../../raw-materials/FetchPurchaseRecordByRecordId";
import { LucideAlertCircle } from "lucide-react";
import { Calendar } from "primereact/calendar";
import ProductionToggle from "../../../utils/ui/form-utils/toggle-input/ProductionToggle";

const ProductionProcessStartForm = (props: any) => {
  const selectedCount = props.selectedItems?.length || 0;

  // Find the selected process to display its available quantity
  const selectedProcessData = props.completedProcesses.find(
    (p: any) => p.id === props.selectedPreviousProcessId
  );

  return (
    <div className="space-y-10">
      {/* 1. INPUT SOURCE SELECTION */}
      <section className="bg-white p-8 rounded-[2.5rem] border border-indigo-100 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <LuHistory className="text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">Select Input Source</h2>
        </div>
        <Option
          label="Select Item Coming From"
          isRequired
          placeholder="Choose where items are coming from..."
          value={props.selectedPreviousProcessId}
          onChange={(val: string) => {
            props.setSelectedPreviousProcessId(val);
            if (val) {
              props.setSelectedItems([]); // Clear raw materials if selecting a process
              // Auto-fill quantity if continuing a chain
              const proc = props.completedProcesses.find((p: any) => p.id === val);
              if (proc) props.setTargetedQty(proc.achievedQtyRel?.finalQtyNos || 0);
            } else {
              props.setTargetedQty(props.recordMetaData?.remainingQtyNos || 0);
            }
          }}
          options={[
            { label: "🆕 STARTING STAGE (Uses Warehouse Raw Materials)", value: "" },
            ...props.completedProcesses.map((p: any) => ({
              label: `➡️ FROM: ${p.stepName} (${p.achievedQtyRel?.finalQtyNos || 0} units available)`,
              value: p.id
            }))
          ]}
        />
      </section>

      {/* 2. MATERIAL ALLOCATION (Only for Initial Stage) */}
      {!props.selectedPreviousProcessId && (
        <section className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <LuShieldCheck className="text-indigo-600" size={22} />
              <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Material Allocation</h2>
            </div>
            {selectedCount > 0 && (
              <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-3 py-1 rounded-full">{selectedCount} SELECTED</span>
            )}
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden p-2">
            <FetchPurchaseRecordByRecordId
              data={props.data}
              selectedItems={props.selectedItems}
              setSelectedItems={props.setSelectedItems}
            />
          </div>

          {selectedCount === 0 && (
            <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-4 rounded-2xl border border-amber-100 mx-2 text-xs font-medium">
              <LucideAlertCircle size={16} /> Select warehouse materials to begin initial stage.
            </div>
          )}
        </section>
      )}

      {/* 3. CONFIGURATION FORM */}
      <form onSubmit={props.handleStartProductionProcess} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-slate-900 p-8 text-white flex items-center gap-4">
          <LuLayers className="text-indigo-400" size={24} />
          <div>
            <h4 className="text-lg font-bold">Process Strategy</h4>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Configure Batch Execution</p>
          </div>
        </div>

        <div className="p-8 space-y-8">
          <TextInput
            defaultText={undefined}
            placeHolderText="e.g. Cutting, Bending, Welding..."
            inputLabel="Current Process Name"
            textValue={props.setProcessName}
            isRequired
            fieldId="processName"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <NumberInput
                placeHolderText="Enter quantity"
                numberValue={props.setTargetedQty}
                inputLabel="Planned Quantity"
                isRequired
                fieldId="plannedQuantity"
                // If it's a sequential stage, show the parent's final qty as default
                defaultNumber={props.selectedPreviousProcessId ? selectedProcessData?.achievedQtyRel?.finalQtyNos : props.recordMetaData?.remainingQtyNos}
              />
              <p className="text-[10px] text-slate-400 px-1 font-bold italic">
                {props.selectedPreviousProcessId 
                  ? `Pulling from "${selectedProcessData?.stepName}"` 
                  : `Remaining in PO: ${props.recordMetaData?.remainingQtyNos || 0} units`}
              </p>
            </div>

            <NumberInput
              placeHolderText="Days"
              defaultNumber={props.recordMetaData?.remainingTimeline}
              numberValue={props.setExpectedDaysRequired}
              inputLabel="Expected Duration (Days)"
              isRequired
              fieldId="expectedDaysRequire"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="w-full mt-0 md:mt-[7px]">
              <label className="block text-sm font-medium text-slate-700 mb-1">Batch Start Date <span className="text-rose-500">*</span></label>
              <Calendar value={props.processStartedAt} onChange={(e) => props.setProcessStartedAt(e.value as Date | null)} showIcon dateFormat="dd/mm/yy" className="w-full" />
            </div>

            <ProductionToggle onChange={(e: any) => props.setProductionType(e)} />

            <Option
              isRequired
              placeholder="Select manufacturing type"
              label="Manufacturing Type"
              value={props.stepType}
              onChange={props.setStepType}
              options={[{ label: "Internal (In-House)", value: "INHOUSE" }, { label: "External (Vendor)", value: "VENDOR" }]}
            />

            {props.productionType === "PART_PRODUCTION" && (
              <NumberInput
                inputLabel="Total Stages in Chain"
                numberValue={props.setTotalPartProductionStage}
                placeHolderText="e.g. 5"
                isRequired
                fieldId="totalPhase"
              />
            )}
          </div>

          <div className="flex justify-end pt-4">
            <ThemeBtn
              btnType="submit"
              btnText={props.selectedPreviousProcessId ? "Start Stage & Auto-Finish Previous" : "Launch Initial Process"}
              iconsLogo={<LuSaveAll />}
              isDisable={!props.selectedPreviousProcessId && selectedCount === 0}
            />
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductionProcessStartForm;