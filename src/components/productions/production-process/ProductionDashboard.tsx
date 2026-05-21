// import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
// import {
//   Plus,
//   ChevronDown,
//   ChevronUp,
//   Zap,
//   TrendingUp,
//   Wallet,
//   Package,
//   Target,
//   Ban,
//   ArrowRight,
//   PackageCheck,
//   PackageX,
// } from "lucide-react";
// import type { ProductionApiResponse } from "./ProcessPreview";

// import { MdAddChart, MdFactory } from "react-icons/md";
// import { Link } from "react-router";
// import ThemeBtn from "../../../utils/ui/buttons/ThemeBtn";

// /* =========================
//    Derived Stage Type
// ========================= */
// type StageManager =
//   ProductionApiResponse["inhouseProductionRel"]["microProcessManager"][number] & {
//     inputQty: number;
//     netOutput: number;
//     stageRejection: number;
//     stageLabour: number;
//     stageProduced: number;
//   };

// const ProductionDashboard = ({
//   data,
//   processId,
//   handleOpenInhouseProcessForm,
// }: {
//   data: ProductionApiResponse;
//   processId: string;
//   handleOpenInhouseProcessForm: Dispatch<SetStateAction<boolean>>;
// }) => {
//   const rel = data?.inhouseProductionRel;

//   const totalStage = Number(rel?.totalStage ?? 0);
//   const stages = rel?.microProcessManager ?? [];

//   const shouldShowBtn = stages.every((stage) => stage?.isQtyAchieved);

//   /* =========================================================
//     PIPELINE QUANTITY CALCULATIONS (FIXED)
// ========================================================= */
//   const pipelineData = useMemo(() => {
//     const targetQty = Number(rel?.requiredQty ?? 0);
//     let totalGlobalRejection = 0;
//     let totalGlobalLabour = 0;

//     const sortedStages = [...stages].sort(
//       (a, b) => Number(a?.stageNumber ?? 0) - Number(b?.stageNumber ?? 0),
//     );

//     const stagesWithMath = sortedStages.map((stage) => {
//       const stageRejection = Number(stage?.rejectionQtyNos ?? 0);
//       const stageProduced = Number(stage?.totalAchievedQtyNos ?? 0);

//       // Net output is what actually moves to the next stage
//       const netOutput = Number(stage?.netAchievedQtyNos ?? 0);

//       // Calculate how many more are needed to reach target despite rejections
//       const remainingNeeded = Math.max(targetQty - netOutput, 0);

//       let stageLabour = 0;
//       stage?.dailyProductionRecord?.forEach((log) => {
//         stageLabour += Number(log?.totalLabourCharges ?? 0);
//       });

//       totalGlobalRejection += stageRejection;
//       totalGlobalLabour += stageLabour;

//       return {
//         ...stage,
//         inputQty: targetQty, // Every stage is aiming for the same targetQty
//         netOutput,
//         remainingNeeded, // Provide this to the UI
//         stageRejection,
//         stageLabour,
//         stageProduced,
//       };
//     });

//     const finalNetQty =
//       stagesWithMath.length > 0
//         ? stagesWithMath[stagesWithMath.length - 1].netOutput
//         : 0;

//     return {
//       stages: stagesWithMath,
//       finalNetQty,
//       totalGlobalRejection,
//       totalGlobalLabour,
//     };
//   }, [stages, rel?.requiredQty]);
//   /* =========================
//      Efficiency Safe Calculation
//   ========================= */
//   const efficiency = useMemo(() => {
//     const required = Number(rel?.requiredQty ?? 0);
//     if (!required) return 0;
//     return (pipelineData.finalNetQty / required) * 100;
//   }, [pipelineData.finalNetQty, rel?.requiredQty]);

//   return (
//     <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-1000">
//       {/* --- TOP INSIGHTS --- */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <InsightCard
//           label="Pipeline Efficiency"
//           value={`${efficiency.toFixed(2)}%`}
//           icon={<TrendingUp size={18} />}
//           chartColor="bg-blue-600"
//           progress={efficiency}
//         />
//         <InsightCard
//           label="Final Net Output"
//           value={pipelineData.finalNetQty.toLocaleString()}
//           subValue={
//             Number(data.inhouseProductionRel.microProcessManager.length) ===
//             Number(data.inhouseProductionRel.totalStage)
//               ? "Ready for Dispatch"
//               : `${Number(data.inhouseProductionRel.totalStage) - Number(data.inhouseProductionRel.microProcessManager.length)} Stage Remaining`
//           }
//           icon={<PackageCheck size={18} className="text-emerald-600" />}
//         />
//         <InsightCard
//           label="Total Waste"
//           value={pipelineData.totalGlobalRejection.toLocaleString()}
//           subValue="Cumulative Rejections"
//           icon={<PackageX size={18} />}
//           status={pipelineData.totalGlobalRejection > 0 ? "warning" : "success"}
//         />
//         <InsightCard
//           label="Total Valuation"
//           value={`₹${pipelineData.totalGlobalLabour.toLocaleString()}`}
//           subValue="Labour Charges"
//           icon={<Wallet size={18} />}
//         />
//       </div>

//       {/* --- STAGE MANAGEMENT SECTION --- */}
//       <div className="space-y-6">
//         <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-2">
//           {/* Title Section */}
//           <div className="w-full">
//             <h2 className="text-lg sm:text-xl font-medium text-slate-800 tracking-tight">
//               Workflow Micro-Processes
//             </h2>

//             <p className="text-xs sm:text-sm text-slate-500 font-medium">
//               Sequential flow: Output minus rejections transfers to next stage
//             </p>
//           </div>

//           {/* Actions */}
//           <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full">
//             {/* Stage Counter */}
//             <div className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-white rounded-2xl border border-slate-200 shadow-sm w-full sm:w-auto">
//               <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />

//               <span className="text-xs font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">
//                 {totalStage} Sequential Stages
//               </span>
//             </div>

//             {/* Button */}
// <div className="flex w-full">
//               <ThemeBtn
//               btnType="button"
//               handleBtnClick={() => handleOpenInhouseProcessForm(true)}
//               btnText="Add Stage"
//               isDisable={!shouldShowBtn || stages.length === totalStage}
//               iconsLogo={<MdAddChart className="text-lg" />}
//             />

// </div>
//           </section>
//         </div>

//         <div className="grid grid-cols-1 gap-6">
//           {pipelineData.stages.map((manager, index) => (
//             <StageManagerCard
//               key={manager.id}
//               manager={manager}
//               index={index}
//               processId={processId}
//             />
//           ))}
//         </div>

//         {/* --- GRAND TOTAL SUMMARY FOOTER --- */}
//         <div className="bg-slate-900 rounded-4xl p-8 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl">
//           <div className="flex items-center gap-4">
//             <div className="w-16 h-16 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
//               <Zap size={32} className="text-blue-400" />
//             </div>
//             <div>
//               <h4 className="text-xl font-semibold">Final Production Yield</h4>
//               <p className="text-slate-400 text-sm">
//                 Summary of the entire manufacturing cycle
//               </p>
//             </div>
//           </div>

//           <div className="flex gap-12">
//             {/* Gross Yield */}
//             <div className="text-center">
//               <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">
//                 Gross Yield
//               </p>
//               <p className="text-2xl font-medium">
//                 {Number(
//                   rel?.requiredQty + pipelineData.totalGlobalRejection,
//                 ).toLocaleString()}
//               </p>
//             </div>

//             {/* Initial Input */}
//             <div className="text-center">
//               <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">
//                 Initial Input
//               </p>
//               <p className="text-2xl font-medium">
//                 {Number(rel?.requiredQty ?? 0).toLocaleString()}
//               </p>
//             </div>

//             {/* Total Loss */}
//             <div className="text-center">
//               <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">
//                 Total Loss
//               </p>
//               <p className="text-2xl font-medium text-rose-400">
//                 {pipelineData.totalGlobalRejection > 0
//                   ? `-${pipelineData.totalGlobalRejection.toLocaleString()}`
//                   : 0}
//               </p>
//             </div>

//             {/* Final Net Qty */}
//             <div className="text-center">
//               <p className="text-blue-400 text-[10px] font-bold uppercase tracking-widest mb-1">
//                 Final Net Qty
//               </p>
//               <p className="text-3xl font-semibold">
//                 {pipelineData.finalNetQty.toLocaleString()}
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// /* =========================
//    Stage Card
// ========================= */
// const StageManagerCard = ({
//   manager,
//   index,
//   processId,
// }: {
//   manager: StageManager;
//   index: number;
//   processId: string;
// }) => {
//   const [isExpanded, setIsExpanded] = useState(false);

//   return (
//     <div
//       className={`group bg-white rounded-3xl border transition-all duration-300 ${
//         isExpanded
//           ? "border-blue-500 shadow-2xl ring-4 ring-blue-50"
//           : "border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-md"
//       }`}
//     >
//       <div className="p-5 md:p-8">
//         <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
//           <div className="flex items-start gap-5">
//             <div className="relative shrink-0">
//               <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
//                 <MdFactory size={28} />
//               </div>
//               <div className="absolute -top-2 -left-2 w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
//                 {index + 1}
//               </div>
//             </div>

//             <div className="space-y-1">
//               <div className="flex flex-wrap items-center gap-2">
//                 <h4 className="text-xl font-bold text-slate-900 tracking-tight">
//                   {manager.stageName}
//                 </h4>
//                 {manager.isQtyAchieved && (
//                   <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
//                     ● Completed
//                   </span>
//                 )}
//               </div>
//               <p className="text-sm text-slate-500 font-medium">
//                 Process ID:{" "}
//                 <span className="text-slate-700">#{processId.slice(-6)}</span>
//               </p>
//             </div>
//           </div>

//           <div className="flex flex-wrap items-center gap-3 ml-0 lg:ml-auto">
//             <div className="hidden sm:block text-right px-4 border-r border-slate-100">
//               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
//                 Net Output
//               </p>
//               <p className="text-2xl font-black text-blue-600 leading-none">
//                 {manager.netOutput.toLocaleString()}
//               </p>
//             </div>

//             {!manager.isQtyAchieved && (
//               <Link
//                 to={`/daily-production-entry/${processId}/${manager.id}/${Number(manager.inputQty) - Number(manager.netOutput)}`}
//                 className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-2xl text-sm font-semibold hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-200"
//               >
//                 <Plus size={18} /> New Entry
//               </Link>
//             )}

//             <button
//               onClick={() => setIsExpanded(!isExpanded)}
//               aria-expanded={isExpanded}
//               className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm transition-all border ${
//                 isExpanded
//                   ? "bg-slate-900 text-white border-slate-900"
//                   : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
//               } cursor-pointer `}
//             >
//               {isExpanded ? "Close" : "View Logs"}
//               {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
//             </button>
//           </div>
//         </div>

//         <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
//           <StatBox
//             label="Initial Input"
//             value={manager.inputQty}
//             icon={<ArrowRight size={14} />}
//             color="blue"
//           />
//           <StatBox
//             label="Gross Yield"
//             value={manager.stageProduced}
//             icon={<Target size={14} />}
//             color="slate"
//           />
//           <StatBox
//             label="Total Rejections"
//             value={manager.stageRejection}
//             icon={<Ban size={14} />}
//             color="rose"
//             isNegative
//           />
//           <StatBox
//             label="Current Flow"
//             value={manager.netOutput}
//             icon={<Package size={14} />}
//             color="indigo"
//             highlight
//           />
//         </div>
//       </div>

//       {isExpanded && (
//         <div className="border-t border-slate-100 bg-slate-50/50 p-3 sm:p-4 md:p-8 animate-in fade-in slide-in-from-top-4 duration-500">
//           <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
//             {/* Desktop Table */}
//             <div className="hidden md:block overflow-x-auto">
//               <table className="w-full text-sm">
//                 <thead>
//                   <tr className="bg-slate-50/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
//                     <th className="py-4 px-6 text-left">Production Date</th>
//                     <th className="py-4 px-6 text-center">Gross Qty</th>
//                     <th className="py-4 px-6 text-center">Defects</th>
//                     <th className="py-4 px-6 text-center">Uptime</th>
//                     <th className="py-4 px-6 text-right">Net Yield</th>
//                   </tr>
//                 </thead>

//                 <tbody className="divide-y divide-slate-100">
//                   {manager.dailyProductionRecord?.length > 0 ? (
//                     manager.dailyProductionRecord.map((log) => (
//                       <tr key={log.id} className="hover:bg-blue-50/30">
//                         <td className="py-4 px-6 font-semibold text-slate-700">
//                           {new Date(log.dateOfWork).toLocaleDateString(
//                             "en-GB",
//                             {
//                               day: "2-digit",
//                               month: "short",
//                               year: "numeric",
//                             },
//                           )}
//                         </td>

//                         <td className="py-4 px-6 text-center">
//                           {Number(log.producedQuantity ?? 0).toLocaleString()}
//                         </td>

//                         <td className="py-4 px-6 text-center">
//                           {Number(log.rejection ?? 0) > 0
//                             ? `-${Number(log.rejection).toLocaleString()}`
//                             : 0}
//                         </td>

//                         <td className="py-4 px-6 text-center">
//                           {log.totalPlayingHours}h
//                         </td>

//                         <td className="py-4 px-6 text-right font-bold">
//                           {(
//                             Number(log.producedQuantity ?? 0) -
//                             Number(log.rejection ?? 0)
//                           ).toLocaleString()}
//                         </td>
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td
//                         colSpan={5}
//                         className="py-12 text-center text-slate-400 italic"
//                       >
//                         No production logs found for this stage.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Mobile Card Layout */}
//             <div className="md:hidden divide-y divide-slate-100">
//               {manager.dailyProductionRecord?.length > 0 ? (
//                 manager.dailyProductionRecord.map((log) => {
//                   const net =
//                     Number(log.producedQuantity ?? 0) -
//                     Number(log.rejection ?? 0);

//                   return (
//                     <div key={log.id} className="p-4 space-y-2">
//                       <div className="flex justify-between">
//                         <span className="text-xs text-slate-400">
//                           Production Date
//                         </span>
//                         <span className="font-semibold text-slate-700">
//                           {new Date(log.dateOfWork).toLocaleDateString(
//                             "en-GB",
//                             {
//                               day: "2-digit",
//                               month: "short",
//                               year: "numeric",
//                             },
//                           )}
//                         </span>
//                       </div>

//                       <div className="flex justify-between">
//                         <span className="text-xs text-slate-400">
//                           Gross Qty
//                         </span>
//                         <span>
//                           {Number(log.producedQuantity ?? 0).toLocaleString()}
//                         </span>
//                       </div>

//                       <div className="flex justify-between">
//                         <span className="text-xs text-slate-400">Defects</span>
//                         <span>
//                           {Number(log.rejection ?? 0) > 0
//                             ? `-${Number(log.rejection).toLocaleString()}`
//                             : 0}
//                         </span>
//                       </div>

//                       <div className="flex justify-between">
//                         <span className="text-xs text-slate-400">Uptime</span>
//                         <span>{log.totalPlayingHours}h</span>
//                       </div>

//                       <div className="flex justify-between font-bold">
//                         <span className="text-xs text-slate-400">
//                           Net Yield
//                         </span>
//                         <span>{net.toLocaleString()}</span>
//                       </div>
//                     </div>
//                   );
//                 })
//               ) : (
//                 <div className="py-12 text-center text-slate-400 italic">
//                   No production logs found for this stage.
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// /* =========================
//    Stat Box
// ========================= */
// type StatColor = "blue" | "rose" | "indigo" | "slate";

// const StatBox = ({
//   label,
//   value,
//   icon,
//   color,
//   isNegative,
//   highlight,
// }: {
//   label: string;
//   value: number;
//   icon: React.ReactNode;
//   color: StatColor;
//   isNegative?: boolean;
//   highlight?: boolean;
// }) => {
//   const colorMap: Record<StatColor, string> = {
//     blue: "text-blue-600 bg-blue-50",
//     rose: "text-rose-600 bg-rose-50",
//     indigo: "text-indigo-600 bg-indigo-50",
//     slate: "text-slate-600 bg-slate-50",
//   };

//   return (
//     <div
//       className={`p-4 rounded-2xl border transition-all ${
//         highlight
//           ? "bg-white border-blue-200 shadow-sm ring-1 ring-blue-100"
//           : "bg-white border-slate-100"
//       }`}
//     >
//       <div className="flex items-center gap-2 mb-1">
//         <span className={`p-1 rounded-md ${colorMap[color]}`}>{icon}</span>
//         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
//           {label}
//         </p>
//       </div>
//       <p
//         className={`text-lg font-bold ${
//           isNegative ? "text-rose-600" : "text-slate-900"
//         }`}
//       >
//         {isNegative && value > 0
//           ? `-${value.toLocaleString()}`
//           : value.toLocaleString()}
//       </p>
//     </div>
//   );
// };

// const InsightCard = ({
//   label,
//   value,
//   subValue,
//   icon,
//   status,
//   chartColor,
//   progress,
// }: {
//   label: string;
//   value: string;
//   subValue?: string;
//   icon: React.ReactNode;
//   status?: "warning" | "success";
//   chartColor?: string;
//   progress?: number;
// }) => (
//   <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all hover:border-blue-300">
//     <div className="flex justify-between items-start mb-4">
//       <div
//         className={`p-2.5 rounded-xl ${
//           status === "warning"
//             ? "bg-rose-50 text-rose-600"
//             : "bg-blue-50 text-blue-600"
//         }`}
//       >
//         {icon}
//       </div>
//     </div>

//     <div className="space-y-1">
//       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
//         {label}
//       </p>
//       <h3 className="text-2xl font-medium text-slate-900">{value}</h3>
//       {subValue && (
//         <p className="text-xs font-medium text-slate-500">{subValue}</p>
//       )}
//     </div>

//     {progress !== undefined && (
//       <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
//         <div
//           className={`${chartColor} h-full transition-all duration-1000`}
//           style={{ width: `${progress}%` }}
//         />
//       </div>
//     )}
//   </div>
// );

// export default ProductionDashboard;
