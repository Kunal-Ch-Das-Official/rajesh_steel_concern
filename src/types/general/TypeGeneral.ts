import { TypeLprDetails } from "../prisma-extend/TypePrismaExtend";

export interface TypeMainCost {
  ratePerPcs?: number;
  ratePerKgs?: number;
  makingCharges: number;
  inFreightCharges: number;
  outFreightCharges: number;
  otherCosts?: TypeOtherCosts[];
  profit: number;
  gst: number;
  total: number;
}

export interface TypeRequiredRawMaterial {
  id: string;
  itemName: string;
  ratePerKg: string;
  weightPerPcs: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  isRemoved: boolean;
}

export interface TypeMakingCharges {
  cause: string;
  rate: string;
}

export interface TypeInwardCarriages {
  weight: string;
  rate: string;
}

export interface TypeFreightCharges {
  consignee: string;
  rate: string;
  totalQty: string;
  quantityType: "KG" | "PCS" | "SET";
}

export interface TypeCostingInput {
  tenderNo: string;
  requiredRawItems: TypeRequiredRawMaterialProps[];
  itemDescription: string;
  makingCharges: TypeMakingCharges[];
  // inwardCarriage: TypeInwardCarriages[];
  salesPromotion: string;
  profitMargin: string;
  freightCharges: TypeFreightCharges[];
  gstCharges: string;
  lprDocs: {
    id: string;
    companyName: string;
    place?: string;
    zone: string;
    quotation: string;
    createdAt: Date | string;
    updatedAt: Date | string;
  }[];
}

export interface TypeUpdateCostingInput {
  requiredRawItems?: TypeRequiredRawMaterialProps[];
  itemDescription?: string;
  makingCharges?: TypeMakingCharges[];
  inwardCarriage?: TypeInwardCarriages[];
  salesPromotion?: string;
  profitMargin?: string;
  freightCharges?: TypeFreightCharges[];
  gstCharges?: string;
}

export interface TypeOtherCosts {
  cause: string;
  cost: string;
  arithmeticType: string;
}

export interface TypeRequiredRawMaterialProps {
  id?: string;
  itemName: string;
  ratePerKg: string;
  weightPerPcs: string;
  inwardCarriageCharge: string | number;
}
