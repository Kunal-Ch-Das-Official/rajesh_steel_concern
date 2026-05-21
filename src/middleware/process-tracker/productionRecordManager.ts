// import { Request, Response, NextFunction } from "express";
// import prisma from "../../prisma";

// /**
//  * Middleware to synchronize the 'isFinished' status of a Production Record
//  * by checking all its Consignee-wise production sub-records.
//  */
// const productionRecordManager = async (
//   req: Request,
//   res: Response,
//   next: NextFunction,
// ): Promise<void> => {
//   const { consgineeRecordId }: { consgineeRecordId?: string } = req.params;

//   // If no recordId is in params, we check if it's in the body (common for POST/PATCH)
//   const targetId = consgineeRecordId || req.body.productionRecordId;
//   if (!targetId) return next();

//   try {
//     const record = await prisma.production_record.findUnique({
//       where: { id: targetId },
//       include: {
//         consigneeWiseProductionRecord: {
//           include: {
//             processes: {
//               select: { isFinished: true },
//             },
//           },
//           select: {
//             id: true,
//             isCompleted: true,
//             totalStages: true,
//             processes: true,
//           },
//         },
//       },
//     });

//     // 1. Exit early if already finished or doesn't exist
//     if (!record || record.isFinished) return next();

//     let allConsigneesFinished = true;
//     const consigneeUpdates: string[] = [];

//     // 2. Evaluate each Consignee Record
//     for (const consignee of record.consigneeWiseProductionRecord) {
//       const processesCount = consignee.processes.length;

//       // A consignee record is finished if all stages are created and all processes are done
//       const isConsigneeDone =
//         consignee.totalStages > 0 &&
//         processesCount >= consignee.totalStages &&
//         consignee.processes.every((p) => p.isFinished);

//       if (!isConsigneeDone) {
//         allConsigneesFinished = false;
//       } else if (!consignee.isCompleted) {
//         // If logic says it's done but DB says it's not, queue for update
//         consigneeUpdates.push(consignee.id);
//       }
//     }

//     // 3. Perform Atomic Updates if everything is complete
//     if (allConsigneesFinished) {
//       await prisma.$transaction(async (tx) => {
//         // Update Consignee records that weren't marked complete yet
//         if (consigneeUpdates.length > 0) {
//           await tx.consignee_wise_production.updateMany({
//             where: { id: { in: consigneeUpdates } },
//             data: { isCompleted: true },
//           });
//         }

//         // Update the main Production Record
//         await tx.production_record.update({
//           where: { id: targetId },
//           data: {
//             isFinished: true,
//             // Note: Ensure your schema has 'endDate' or similar if needed
//           },
//         });

//         // Update the linked Purchase Order
//         await tx.purchase_orders.update({
//           where: {
//             id: record.purchaseOrderId,
//             currentStatus: "IN_PROGRESS",
//           },
//           data: { currentStatus: "COMPLETED" },
//         });
//       });
//     }

//     return next();
//   } catch (error) {
//     // We log the error but don't block the request cycle in middleware
//     console.error(`[ProductionRecordManager Error]:`, error);
//     return next();
//   }
// };

// export default productionRecordManager;
