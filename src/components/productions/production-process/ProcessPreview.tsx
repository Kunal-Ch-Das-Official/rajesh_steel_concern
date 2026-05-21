// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { type Dispatch, type SetStateAction, useMemo } from "react";
// import { Settings } from "lucide-react";
// import { Link } from "react-router";
// import { FaTruckArrowRight } from "react-icons/fa6";
// import ProductionDashboard from "./ProductionDashboard";
// import VendorSplitView from "./VendorSplitView";

// /* -------------------- Updated Interfaces -------------------- */

// export interface ProductionData {
//   id: string;
//   stepName: string;
//   stepType: "INHOUSE" | "VENDOR" | string;
//   status: string;
//   startedAt: string;
//   expectedDaysTookDate: string;
//   expectedDaysTook: number;
//   maxCompletionLimit: number;
//   plannedQuantity: number;
//   inhouseProductionRel: any;
//   vendorProductionRel?: any;
//   // UPDATED: Nested structure to match the specific API response
//   consigneeWiseProductionRecord: {
//     id: string;
//     location: string;
//     productionRecordRel: {
//       purchaseOrderRel: {
//         orderingParty: string;
//         PONumber: string;
//         zone?: string;
//       };
//     };
//   };
// }

// const ProcessPreview: React.FC<{
//   data: ProductionData;
//   handleOpenInhouseProcessForm: Dispatch<SetStateAction<boolean>>;
//   setReceiptModalOpen: Dispatch<
//     SetStateAction<{
//       status: boolean;
//       productionId?: string;
//     }>
//   >;
// }> = ({ data, handleOpenInhouseProcessForm, setReceiptModalOpen }) => {
  
//   // Memoized PO data for cleaner JSX
//   const poInfo = useMemo(() => 
//     data.consigneeWiseProductionRecord?.productionRecordRel?.purchaseOrderRel, 
//   [data]);

//   // Safe calculation for totalSent
//   const totalSent = useMemo(() => {
//     const sentRecords = data.vendorProductionRel?.sent ?? [];
//     return sentRecords.reduce(
//       (acc: number, item: any) => acc + Number(item.sentQty || 0),
//       0
//     );
//   }, [data.vendorProductionRel]);

//   const isTargetReached = totalSent >= Number(data.plannedQuantity);

//   return (
//     <div className="min-h-screen bg-slate-50 p-4 md:p-8">
//       <div className="max-w-7xl mx-auto">
//         {/* TOP HEADER */}
//         <header className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//           <div>
//             <div className="flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-[0.2em] mb-2">
//               <Settings size={14} /> Step: {data.stepName} | Type: {data.stepType}
//             </div>
//             <h1 className="text-2xl font-black text-slate-900 tracking-tight">
//               {poInfo?.orderingParty || "N/A"}
//             </h1>
//             <p className="text-slate-500 text-sm font-medium mt-1">
//               PO #{poInfo?.PONumber || "N/A"}{" "}
//               <span className="mx-2 text-slate-300">|</span> 
//               Location: {data.consigneeWiseProductionRecord?.location || "N/A"}
//             </p>
//           </div>

//           <div className="flex items-center gap-3">
//             <div
//               className={`px-4 py-2 rounded-xl text-xs font-bold border ${
//                 data.status === "CLOSED" 
//                   ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
//                   : "bg-blue-50 text-blue-700 border-blue-100"
//               }`}
//             >
//               {data.status.replace(/_/g, " ")}
//             </div>

//             {/* VENDOR ACTIONS: Logic for supplying material */}
//             {data.stepType === "VENDOR" && data.status !== "CLOSED" && !isTargetReached && (
//               <div>
//                 {(!data.vendorProductionRel?.sent || data.vendorProductionRel.sent.length === 0) ? (
//                   <Link
//                     to={`/goods-send-record/vendor/${data.id}/${data.plannedQuantity}/${data.expectedDaysTook}`}
//                     className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
//                   >
//                     Supply Material <FaTruckArrowRight />
//                   </Link>
//                 ) : (
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setReceiptModalOpen({
//                         status: true,
//                         productionId: data.vendorProductionRel?.id,
//                       })
//                     }
//                     className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 cursor-pointer"
//                   >
//                     Supply more <FaTruckArrowRight />
//                   </button>
//                 )}
//               </div>
//             )}
//           </div>
//         </header>

//         {/* MAIN CONTENT AREA */}
//         <div className="transition-all duration-300">
//             {data.stepType === "INHOUSE" ? (
//               <div className="w-full">
//                 <ProductionDashboard
//                   data={{ inhouseProductionRel: data.inhouseProductionRel }}
//                   processId={data.id}
//                   handleOpenInhouseProcessForm={handleOpenInhouseProcessForm}
//                 />
//               </div>
//             ) : (
//               <VendorSplitView data={data as any} />
//             )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProcessPreview;