// import type { TypeAddRawMaterialData } from "../component-types/TypeComponentProps";

import type {
  RawGoodsPurchase,
  RawMaterialApiResponse,
} from "../../pages/raw-materials/PreviewRawMaterialPage";

export interface TypeUserData {
  id: string;
  userName: string;
  fullName: string;
  emailId: string;
  isEmailVerified: boolean;
  isActive: boolean;
  password: string | null;
  isGoogleUser: boolean;
  avatar: string | null;
  avatarPublicId: string | null;
  phoneNumber: string | null;
  phoneVerified: boolean;
  role: "VENDOR" | "USER" | "EMPLOYEE" | "DIRECTOR" | "HUMAN_RESOURCE" | string;
  address: string | null;
  pinCode: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  ordersCount: number | null;
  directorResponse: "PENDING" | "APPROVED" | "REJECTED" | string;

  respondBy: string | null;
  respondAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | null | string;
  isRemoved: boolean;

  // Relationship's types is pending
}

export type Role =
  | "DIRECTOR"
  | "EMPLOYEE"
  | "VENDOR"
  | "USER"
  | "HUMAN_RESOURCE";

export type NotificationStatus =
  | "PENDING"
  | "RESOLVED"
  | "APPROVED"
  | "REJECTED";

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface CostingNotification {
  id: string;
  heading: string;
  message: string;
  itemId: string;
  itemName: string;
  status: NotificationStatus;
  willPushTo: Role;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  isRead: boolean;
  isRemoved: boolean;
}

export interface CostingApprovalDecision {
  id: string;
  approvalStatus: ApprovalStatus;
  rejectionMessage: string | null;
  createdAt: string;
  updatedAt: string | null;
  isRemoved: boolean;
  operationDoneBy: string | null;
  costingId: string;
  doneBy: TypeUserData | null;
}

export interface VendorProduction {
  id: string;
  providedNos: unknown; // Json
  suppliedNos: unknown | null; // Json
  expectedDays: number;
  calculateExpectedDate: string;
  rate: number;
  typeOfWork: string;
  remainingQty: number;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;

  vendorId: string;
  processId: string;
  providedItemId: string;
}

export interface TenderCosting {
  id: string;
  costingFor: string;
  costingSheet: unknown; // Json
  isRemoved: boolean;
  isApproved: boolean | null;
  amendment: boolean | null;
  approvedBy: string | null;
  createdAt: string;
  updatedAt: string | null;
  tenderId: string;
  creatorId: string;
}

export interface UserPreviewResponse {
  id: string;
  userName: string;
  fullName: string;
  emailId: string;
  isEmailVerified: boolean;
  avatar: string | null;
  phoneNumber: string | null;
  phoneVerified: boolean;
  role: Role;
  address: string | null;
  pinCode: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  createdAt: string;
  updatedAt: string;

  // ✅ Relations (fully typed)
  costings: TenderCosting[];
  approvalDecisions: CostingApprovalDecision[];
  vendorProdRef: VendorProduction[];
  notifications: CostingNotification[];
}

// types.ts
export interface TypeCloudinaryResponse {
  publicId: string;
  accessUrl: string;
}

export interface TypeOtherQuote {
  id: string;
  companyName: string;
  place: string | null;
  zone: string;
  quotation: string;
}

export interface TypeConsignee {
  id: string;
  quantity: string;
  quantityType: "SET" | "NOS";
  state: string;
  location: string;
  rate: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date | null;
  isRemoved?: boolean;
  tenderId?: string;
  purchaseOrderId?: TypePurchaseOrder[] | null;
}

export interface TypeTenderTabulation {
  id: string;
  itemName: string;
  tenderNo: string;
  tenderDate: Date | null;
  tenderFile: TypeCloudinaryResponse;
  createdAt: string;
  isRemoved: boolean;
  othersQuote: TypeOtherQuote[];
  consignee: TypeConsignee[];
  costings: TypeTenderCostingSheets[];
}

export interface TypeTenderCostingSheets {
  id: string;
  costingFor: string;
  costingSheet: TypeCloudinaryResponse;
  isApproved: boolean;
  approvedBy: string | null;
  createdAt: string | Date;
  updatedAt: string | Date | null;
  creatorId: string;
  tenderId: string;
  isRemoved: boolean;
  amendment: boolean | null;
  approvalDecision: TypeApprovalDecision[];
}

export interface TypeApprovalDecision {
  id: string;
  approvalStatus: "APPROVED" | "REJECTED" | "PENDING";
  rejectionMessage: string;
  createdAt: string | Date;
  updatedAt: string | Date | null;
  isRemoved: boolean;
  operationDoneBy: string;
  costingId: string;
}

export type TenderCostingRawData = {
  id: string;
  itemDescription: string;

  makingCharges: {
    cause: string;
    rate: string;
  }[];
  inwardCarriage: {
    rate: string;
    weight: string;
  }[];

  freightCharges: {
    rate: string;
    totalQty: string;
    consignee: string;
    quantityType: string | "KG" | "PCS";
  }[];

  salesPromotion: string;
  profitMargin: string;
  gstCharges: string;

  createdAt: string; // ISO string from API
  updatedAt?: string | null;

  rawMaterials: {
    itemName: string;
    ratePerKg: string;
    weightPerPcs: string;
    inwardCarriageCharge: string;
  }[];

  costingSheetRel: TypeConsignee[];
};

export interface TypeProductCatalogue {
  id: string;
  itemName: string;
  itemDescription: string;
  itemMeasurement: string;
  itemWeight: number;
  itemPhoto: ItemPhoto;

  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;

  currentStock: number;

  currentStockRef: CurrentStockRef;
}

export interface ItemPhoto {
  publicId: string;
  accessUrl: string;
}

export interface CurrentStockRef {
  id: string;
  productId: string;

  availableQtyNos: number;
  availableQtyKgs: number;
  totalRejectedQty: number;

  createdAt: string;
  updatedAt: string;

  activityHistory: StockActivityHistory[];
}

export interface StockActivityHistory {
  id: string;

  activityType: ActivityType;

  producedItemStockId: string;

  activityQtyNos: number;
  activityQtyKgs: number;

  activityQtyRejectionNos: number;

  itemMovedFrom: string | null;
  itemMovedTo: string | null;

  createdAt: string;
  updatedAt: string;
}

export type ActivityType = "INHOUSE_ENTRY" | "VENDOR_ENTRY" | "DISPATCH";

export interface TypePurchaseOrder {
  orderingParty: string;
  PONumber: string;
  PODate: Date | string;
  zone: string;
  orderQuantity: string | number;
  orderWeight: string | number;
  deliveryPeriod: string;
  deliveryDate: Date | string;
  inspectionAgency: string;
  orderValue: string | number;
  paymentTerm: string;
  securityDeposit: string | number;
  itemId: string;
  consigneeIds: string[];
  tenderId: string;
}

export interface TypePurchaseOrderApiResponse {
  id: string;
  orderingParty: string;
  PONumber: string;
  PODate: string; // ISO date string
  zone: string;
  orderWeight: number;

  extendedDp: string | null;

  inspectionAgency: string;

  orderValue: number;
  paymentTerm: string;
  securityDeposit: number;
  duePayment: number | null;

  currentStatus: "PENDING" | "COMPLETED" | "CANCELLED";
  orderDeliveryStatus: "PENDING" | "DELIVERED" | "IN_PROGRESS";

  isCanceled: boolean;
  letterOfAcceptance: string | null;
  quantityType: "SET" | "NOS";

  purchaseOrderDocs: TypeCloudinaryResponse;
  productionRecord: TypeProductionRecordDetailsResponse | null;

  createdAt: string; // ISO date string
  updatedAt: string | null;

  tenderId: string;
  itemId: string;
  inspectionCall: TypeInspectionCallData[];
  itemRelation: TypeProductCatalogue;
  deliveryTimelineDetails: {
    id: string;
    rate: number;
    state: string;
    location: string;
    quantity: number;
    deliveryDate: string;
    quantityType: "SET" | "NOS";
  }[];
}

export interface TypeConsigneeResponse {
  id: string;
  state: string;
  location: string;
  createdAt: string;
  updatedAt: string | null;
  isRemoved: boolean;
  tenderId: string;
  purchaseOrderId: string;
}

export interface RawMaterialPurchaseRecord {
  id: string;
  purchaseOrderId: string;
  rawMaterialId: string;
  sellerName: string;
  quantity: number;
  totalCost: number;

  dateOfPurchase: string | Date; // ISO string
  createdAt: string | Date; // ISO string
  updatedAt: string | Date; // ISO string

  productionRecordId: string | null;
  isRemoved: boolean;
}

// 🔹 Root Response
export interface TypeInspectionCallData {
  id: string;
  callType: "INSPECTION_CALL" | "RE_INSPECTION_CALL";
  callDocument: TypeCloudinaryResponse[];
  isCallUpload: boolean;
  submittedAt: string; // ISO Date
  inspectionDate: string; // ISO Date
  purchaseOrderId: string;
  createdAt: string;
  updatedAt: string;

  inspectionProcess: TypeInspectionProcess[];
  purchaseOrderRel: TypePurchaseOrderInspection;
}

// 🔹 Inspection Process
export interface TypeInspectionProcess {
  id: string;
  inspectionStatus: "PENDING" | "COMPLETED" | "REJECTED";
  inspectionResultStatus: "NOT_DONE_YET" | "PASS" | "FAILED";
  rejectionReason: string | null;
  isActive: boolean;
  inspectionDate: string | null;
  inspectionCallId: string;
  createdAt: string;
  updatedAt: string;

  inspectionDocuments: TypeInspectionDocument[];
}

// 🔹 Inspection Documents
export interface TypeInspectionDocument {
  id: string;
  documentName: string;
  accessUrl: string;
  publicId: string;
  createdAt: string;
  updatedAt: string;
  inspectionProcessId: string;
}

// 🔹 Purchase Order Relation
export interface TypePurchaseOrderInspection {
  PODate: string;
  PONumber: string;
  currentStatus: string;
  deliveryDate: string;
  inspectionAgency: string;
  orderQuantity: number;
  orderingParty: string;
  zone: string;
}

// export interface TypeInspectionCallData {
//   id: string;
//   callType: string;
//   callDocument: TypeCloudinaryResponse[];
//   isCallUpload: boolean;
//   submittedAt: string;
//   inspectionDate: string;
//   purchaseOrderId: string;
//   createdAt: string;
//   updatedAt: string;
//   inspectionProcess: {
//     id: string;
//     inspectionStatus: "PENDING" | "COMPLETED" | "REJECTED";
//     inspectionResultStatus: "NOT_DONE_YET" | "PASS" | "FAILED";
//     inspectionDocuments: TypeCloudinaryResponse[] | null;
//     rejectionReason: string | null;
//     isActive: boolean;
//     inspectionDate: Date | null;
//     inspectionCallId: string;
//     createdAt: string;
//     updatedAt: string;
//   }[];
// }

export interface TypePurchaseOrderDetailsResponse {
  id: string;
  orderingParty: string;
  PONumber: string;
  PODate: string; // ISO string

  orderQuantity: number;
  orderWeight: number;

  deliveryPeriod: string;
  extendedDp: string | null;
  deliveryDate: string; // ISO string

  inspectionAgency: string;

  orderValue: number;
  paymentTerm: string;
  securityDeposit: number;
  duePayment: number | null;
  quantityType: "SET" | "NOS";
  currentStatus: "PENDING" | "COMPLETED" | "CANCELLED" | string;
  orderDeliveryStatus: "PENDING" | "DELIVERED" | "IN_PROGRESS" | string;

  isCanceled: boolean;
  isRemoved: boolean;

  letterOfAcceptance: TypeCloudinaryResponse;

  purchaseOrderDocs: TypeCloudinaryResponse;

  createdAt: string; // ISO string
  updatedAt: string | null;

  tenderId: string;
  itemId: string;

  /* 🔗 Relations */
  itemRelation: TypeProductCatalogue;
  rawMaterialPurchase: RawMaterialPurchaseRecord[];
  consigneeRel: TypeConsigneeResponse[];
  inspectionCall: TypeInspectionCallData[];
  tenderRelation: TypeTenderTabulation;
  deliveryTimelineDetails: {
    id: string;
    rate: number;
    state: string;
    location: string;
    quantity: number;
    deliveryDate: string;
    quantityType: "SET" | "NOS";
  }[];
}

export interface TypeLabour {
  id: string;
  labourName: string;
  phoneNumber: string;
  dailyWage: string;
  isFixedWage: boolean;
  isRemoved: boolean;
  createdAt: string;
  updatedAt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  productions?: any;
}

export interface TypeMachines {
  id: string;
  machineName: string;
  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;
}

export interface TypeProductionRecordResponse {
  id: string;
  purchaseOrderId: string;
  catalogueId: string;
  plannedQuantity: number;
  isFinished: boolean;
  startDate: string;
  endDate: string | null;
  requiredTimeline: number;
  calculatedTimelineDate: string;
  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;
  productCatalogueRef: {
    id: string;
    itemName: string;
  };
  purchaseOrderRel: {
    orderingParty: string;
    zone: string;
  };
}

export interface ProductionRawConsumption {
  id: string;

  productionProcessId: string;
  productionProcessRel: TypeProductionProcess;
  rawMaterialId: string;
  rawMaterialRel?: RawMaterialApiResponse;

  consumedQty: number;
  consumedAt: string;

  processAssignStockId: string;
}

export type ProductionStepType = "INHOUSE" | "VENDOR";
export type ProductionStepStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface TypeProductionProcess {
  id: string;
  recordId: string;
  stepName: string;
  stepType: ProductionStepType;
  status: ProductionStepStatus;

  plannedQuantity: number;

  startedAt: string; // ISO string
  completedAt: string | null; // ISO string or null

  expectedDaysTook: number;
  expectedDaysTookDate: string; // ISO string

  maxCompletionLimit: number;

  createdAt: string; // ISO string
  updatedAt: string; // ISO string

  isRemoved: boolean;
  isFinished: boolean;
}

export interface TypeProcessAssignStock {
  id: string;

  productionRecordId: string;

  rawMaterialId: string;

  rawMaterial: RawMaterialApiResponse;

  rawPurchases: RawGoodsPurchase[];
  consumptions: ProductionRawConsumption[];

  availableQtyNos: number;
  availableQtyKgs: number;

  createdAt: string;
  updatedAt: string;
}

export interface TypeRemainderQty {
  id: string;
  consigneeWiseProdId: string;
  remainingQtyNos: number;
  remainingQtyKgs: string;
  remainingQtyType: "NOS" | "KGS" | string;
  remainingTimeline: number;
  remainingStageQty: number;
  createdAt: string;
  updatedAt: string;
}
export interface TypeConsigneeWiseProductionRecord {
  id: string;
  consigneeId: string;
  location: string;
  quantity: number;
  quantityType: "NOS" | "KGS" | string;
  startDate: string; // ISO Date
  deliveryDate: string; // ISO Date
  deliveryTimeline: number;
  totalStages: number;
  state: string;
  rate: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  productionRecordId: string;

  remainderQtyRel: TypeRemainderQty;

  processAssignStock: TypeProcessAssignStock[];
  processes: TypeProductionProcess[];
}

export interface TypeProductionRecordDetailsResponse {
  id: string;
  purchaseOrderId: string;
  catalogueId: string;
  plannedQuantity: number;
  isFinished: boolean;
  startDate: string; // ISO
  endDate: string | null;
  requiredTimeline: number;
  calculatedTimelineDate: string; // ISO
  totalStages: number;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  isRemoved: boolean;

  purchaseOrderRel: {
    id: string;
    orderingParty: string;
    PONumber: string;
    PODate: string;
    zone: string;
    orderQuantity: number;
    orderWeight: number;
    deliveryPeriod: string;
    extendedDp: string | null;
    deliveryDate: string;
    inspectionAgency: string;
    orderValue: number;
    paymentTerm: string;
    securityDeposit: string | null;
    duePayment: string | null;
    currentStatus: string;
    orderDeliveryStatus: string;
    isCanceled: boolean;
    isRemoved: boolean;
    tenderRelation: any;

    letterOfAcceptance: TypeCloudinaryResponse;
    purchaseOrderDocs: TypeCloudinaryResponse | null;

    createdAt: string;
    updatedAt: string | null;

    tenderId: string;
    itemId: string;
    rawMaterialPurchase: {
      id: string;
      quantity: number;
      totalCost: number;
      dateOfPurchase: string;

      rawMaterialId: string;
      purchaseOrderId: string;
      productionRecordId: string;

      createdAt: string;
      updatedAt: string;
      isRemoved: boolean;

      rawMaterial: {
        id: string;
        itemName: string;
        ratePerKg: number;
        weightPerPcs: number;

        createdAt: string;
        updatedAt: string | null;
        isRemoved: boolean;
      };
    }[];
    deliveryTimelineDetails: {
      rate: number;
      state: string;
      location: string;
      quantity: number;
      startDate: Date | string | null;
      consigneeId: string;
      totalStages: number;
      deliveryDate: Date | string | null;
      quantityType: "NOS" | "SET";
    }[];
  };
  productCatalogueRef: {
    id: string;
    itemName: string;
    itemDescription: string; // HTML string
    itemMeasurement: string;
    itemPhoto: TypeCloudinaryResponse;
    itemWeight: string;
    createdAt: string;
    updatedAt: string;
    isRemoved: boolean;
    currentStock: number;
  };
  processes: {
    id: string;
    recordId: string;
    stepName: string;
    stepType: string;
    status: string;

    startedAt: string;
    completedAt: string | null;

    expectedDaysTook: number;
    expectedDaysTookDate: string;

    createdAt: string;
    updatedAt: string;

    isRemoved: boolean;
    isFinished: boolean;
  }[];
  processAssignStock: TypeProcessAssignStock[];
  consigneeWiseProductionRecord: TypeConsigneeWiseProductionRecord[];
}

export interface RawGoodsPurchasesPreview {
  id: string;
  quantity: number;
  totalCost: number;
  dateOfPurchase: string;

  rawMaterialId: string;
  purchaseOrderId: string;
  productionRecordId: string;

  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;

  rawMaterial: {
    id: string;
    itemName: string;
    ratePerKg: number;
    weightPerPcs: number;

    createdAt: string;
    updatedAt: string | null;
    isRemoved: boolean;
  };
}

export interface TypeProductionProcessResponse {
  id: string;
  consigneeWiseProdId: string;
  stepName: string;
  stepType: string;
  status: string;
  plannedQuantity: number;
  startedAt: string;
  completedAt: string | null;
  expectedDaysTook: number;
  expectedDaysTookDate: string;
  maxCompletionLimit: number;
  createdAt: string;
  updatedAt: string;
  isRemoved: boolean;
  isFinished: boolean;
  achievedQtyRel: {
    id: string;
    currentStageName: string;
    achivedQtyNos: number;
    rejectionQty: number;
    finalQtyNos: number;
  };
  inhouseProductionRel: {
    id: string;
    totalStage: number;
    requiredQty: number;
    isFinishedGood: boolean;
    microProcessManager: Array<{
      stageName: string;
      stageNumber: number;
      totalAchievedQtyNos: number;
    }>;
  } | null;
  vendorProductionRel: any;
  consigneeWiseProductionRecord: {
    totalStages: number;
    deliveryDate: string;
    isCompleted: boolean;
    productionRecordRel: {
      isFinished: boolean;
      purchaseOrderRel: {
        orderingParty: string;
        PONumber: string;
        zone?: string; // Optional as not in current JSON
      };
    };
  };
}
