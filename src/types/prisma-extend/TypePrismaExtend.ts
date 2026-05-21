import { Prisma } from "@prisma/client";

export interface TypeLprDetails extends Prisma.JsonObject {
  id: string;
  companyName: string;
  place?: string;
  zone: string;
  quotation: string;
}
export interface CloudUploadResult extends Prisma.JsonObject {
  accessUrl: string;
  publicId: string;
}

export interface TypeConsignee extends Prisma.JsonObject {
  id: string;
  location: string;
  state: string;
  quantity: string;
  rate?: string;
  quantityType: "SET" | "NOS"
}
