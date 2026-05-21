import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import PreviewRawMaterial from "../../components/raw-materials/PreviewRawMaterial";
import apiUrl from "../../apis/apiUrl";
import envConfig from "../../config/envConfig";
import InternalErrorRes from "../../utils/toast/InternalErrorRes";
import Spinner from "../../utils/ui/spinner/Spinner";
import PrivateBreadCrumb from "../../utils/ui/breadcrumbs/PrivateBreadCrumb";

export type StockMovementType =
  | "NEW_PURCHASE"
  | "PRODUCTION_ISSUE"
  | "RETURN"
  | "ADJUSTMENT"
  | "TRANSFER";

export interface StockMovementRecord {
  id: string;
  rawMaterialStockId: string;
  typeOfMovement: StockMovementType;
  rawPurchaseId: string | null;
  productionProcessId: string | null;
  movementQtyNos: number;
  movementQtyKgs: number;
  itemMovedFrom: string;
  itemMovedTo: string;
  createdAt: string; // ISO date
  updatedAt: string | null;
}

export interface RawGoodsPurchase {
  id: string;
  sellerName: string;
  quantity: number;
  totalCost: number;
  dateOfPurchase: string; // ISO date
  rawMaterialId: string;
  purchaseOrderId: string;
  productionRecordId: string | null;
  createdAt: string; // ISO date
  updatedAt: string | null;
  isRemoved: boolean;
}

export interface RawMaterialStock {
  id: string;
  rawMaterialId: string;
  availableQtyNos: number;
  availableQtyKgs: number;
  createdAt: string | Date; // ISO date
  updatedAt: string | null | Date;
  movementRecord: StockMovementRecord[];
}

export interface RawMaterialApiResponse {
  id: string;
  itemName: string;
  ratePerKg: number;
  weightPerPcs: number;
  createdAt: string; // ISO date
  updatedAt: string | null;
  isRemoved: boolean;
  rawGoodsPurchases: RawGoodsPurchase[];
  stock: RawMaterialStock;
}

const PreviewRawMaterialPage: React.FC = () => {
  const { materialId }: { materialId?: string | null } = useParams();
  const [rawMaterial, setRawMaterial] = useState<RawMaterialApiResponse | null>(
    null,
  );

  const fetchRawMaterial = useCallback(async () => {
    try {
      const response = await apiUrl.get(
        `${envConfig.FETCH_ONE_RAW_MATERIALS_URL}/${materialId}`,
        {
          withCredentials: true,
        },
      );

      if (!response) {
        throw new Error(
          "Something went wrong, API response were not coming. Please try again or contact to support.",
        );
      } else {
        const result: RawMaterialApiResponse = response.data;

        setRawMaterial(result);
      }
    } catch (error: unknown) {
      InternalErrorRes(error);
    }
  }, [materialId]);

  useEffect(() => {
    fetchRawMaterial();
  }, [fetchRawMaterial]);



  const pageMetaData = [
    {
      pageName: "Manage raw goods",
      pageUrl: "/manage-all-raw-materials",
    },
        {
      pageName: "Preview Stocks",
      pageUrl: `/preview-raw-material/${materialId}`,
    },
  ];

  return (
    <main>
      <PrivateBreadCrumb
        pageMeta={pageMetaData}
        pageTitle={"Preview raw material "}
      />
      {!rawMaterial ? <Spinner /> : <PreviewRawMaterial data={rawMaterial} />}
    </main>
  );
};

export default PreviewRawMaterialPage;
