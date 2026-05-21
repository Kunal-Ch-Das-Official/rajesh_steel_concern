// import React, { useState } from "react";
// import InhouseProductionEntryForm from "../../../components/productions/inhouse-productions/InhouseProductionEntryForm";
// import PrivateBreadCrumb from "../../../utils/ui/breadcrumbs/PrivateBreadCrumb";
// import InternalErrorRes from "../../../utils/toast/InternalErrorRes";
// import { toast } from "react-toastify";
// import apiUrl from "../../../apis/apiUrl";
// import envConfig from "../../../config/envConfig";
// import { useNavigate } from "react-router";

// const NewInHouseProductionEntry: React.FC = () => {
//   const navigate = useNavigate()
//   // Main Form State
//   const [formData, setFormData] = useState<{
//     typeOfWork: string;
//     productionProcessId: string;
//     machineId: string;
//     dateOfWork: Date | null;
//     producedQuantity: number;
//     rejection: number;
//     totalPlayingHours: number;
//     lowProductionReason: string;
//   }>({
//     typeOfWork: "",
//     productionProcessId: "",
//     machineId: "",
//     dateOfWork: null,
//     producedQuantity: 0,
//     rejection: 0,
//     totalPlayingHours: 0,
//     lowProductionReason: "",
//   });

//   // Dynamic Labour State
//   let labourRowsIndex: number = 0;
//   const [labourRows, setLabourRows] = useState([
//     { id: labourRowsIndex++, labourId: "", workingHour: 0 },
//   ]);

//   const pageMetaData = [
//     {
//       pageName: "New entry",
//       pageUrl: "/new-production-entry",
//     },
//   ];

//   const handleCreateNewProductionRecord = async (
//     event: React.FormEvent<HTMLFormElement>
//   ) => {
//     event.preventDefault();

//     const isPlayingAndWorkingHrMatch = labourRows.reduce(
//       (accumulator, currentValue) => accumulator + currentValue.workingHour,
//       0
//     );

//     if (isPlayingAndWorkingHrMatch !== formData.totalPlayingHours) {
//       toast.warn("Working hours and machine playing hours is not same");
//     }

//     const payload = {
//       productionProcessId: formData.productionProcessId,
//       dateOfWork: formData.dateOfWork,
//       typeOfWork: formData.typeOfWork,
//       machineId: formData.machineId,
//       producedQuantity: formData.producedQuantity,
//       rejection: formData.rejection,
//       totalPlayingHours: formData.totalPlayingHours,
//       lowProductionReason: formData.lowProductionReason,
//       labourDetails: labourRows.map((labour) => {
//         return {
//           labourId: labour.labourId,
//           workingHour: labour.workingHour,
//           dateOfWork: formData.dateOfWork,
//         };
//       }),
//     };

//     try {
//       const response = await apiUrl.post(
//         envConfig.INHOUSE_PRODUCTION_ENTRY_URL,
//         payload,
//         {
//           withCredentials: true,
//         }
//       );

//       if (!response.data) {
//         toast.error(
//           <div>
//             <strong className="text-rose-600">Failed!</strong>
//             <p className="text-xs text-gray-800">
//               Something went wrong! Response were not coming. Please try again.
//             </p>
//           </div>
//         );
//       } else {
//         navigate(`/preview-process-breakdown/${formData.productionProcessId}`)
//         toast.success(
//           <div>
//             <strong className="text-green-600">Successful!</strong>
//             <p className="text-xs text-gray-500">{response.data.message}</p>
//           </div>
//         );
//       }
//     } catch (error: unknown) {
//       InternalErrorRes(error);
//     }
//   };
//   return (
//     <main>
//       <PrivateBreadCrumb
//         pageMeta={pageMetaData}
//         pageTitle={"Inhouse Production Entry"}
//         pageDescription="Industrial logging interface with real-time validation."
//       />
//       <InhouseProductionEntryForm
//         formData={formData}
//         setFormData={setFormData}
//         labourRows={labourRows}
//         setLabourRows={setLabourRows}
//         handleSubmit={handleCreateNewProductionRecord}
//       />
//     </main>
//   );
// };

// export default NewInHouseProductionEntry;
