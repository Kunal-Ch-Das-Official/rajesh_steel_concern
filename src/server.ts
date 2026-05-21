// src/server.ts
import express, { NextFunction, Request, Response } from "express";
import cookieParser from "cookie-parser";
import multer from "multer";
import { createServer } from "http";
import cors from "cors";

import authenticationRouter from "./routes/authentication-routes/authenticationRouter";
import directorOperationRouter from "./routes/director-operation-routes/directorOperationRouter";
import tenderOperationRouter from "./routes/tender-operation-routes/tenderOperations";
import tenderCostingRouter from "./routes/tender-operation-routes/tenderCostingRouter";
import labourManagementRouter from "./routes/labour-management-routes/labourManagementRouter";
import machineRouter from "./routes/machines-routes/machineRouter";
import inhouseProductionRouter from "./routes/inhouse-production-routes/inhouseProductionRouter";
import labourPaymentRouter from "./routes/labour-payment-routes/labourPaymentRouter";
import purchaseOrderRouter from "./routes/purchase-order-routes/purchaseOrderRouter";
import productCatalogueRouter from "./routes/produced-items-routes/producedItemsRouter";
import healthCheck from "./routes/healthCheck";
import rawMaterialRouter from "./routes/raw-material-routes/rawMaterialRouter";
import purchaseRawGoodsRouter from "./routes/purchase-raw-goods-routes/purchaseRawGoodsRouter";
import { initSocket } from "./middleware/socket/socket";
import notificationRouter from "./routes/notification-routes/notificationRouter";
import productionRouter from "./routes/productions-routes/productionRouter";
import stockInventoryRouter from "./routes/stock-inventory/stockInventoryRouter";
import rawMaterialLedgerRouter from "./ledgers/routes/raw-materials/rawMaterialLedgerRouter";
import rawCostingSheetLedgerRouter from "./ledgers/routes/costing-sheet/rawCostingSheetLedgerRouter";
import productCatalogueLedgerRouter from "./ledgers/routes/product-catalogue/productCatalogueLedgerRouter";
import purchaseOrderLedgerRouter from "./ledgers/routes/purchase-order/purchaseOrderLedgerRouter";
import vendorLedgerRouter from "./ledgers/routes/vendor/vendorLedgerRouter";
import machineListLedgerRouter from "./ledgers/routes/machine-list/machineListLedgerRouter";
import factoryWorkerLedgerRouter from "./ledgers/routes/factory-worker/factoryWorkerLedgerRouter";
import inspectionRouter from "./routes/inspection-routes/inspectionRouter";

const app: express.Application = express();
const httpServer = createServer(app);

// 🔥 Initialize Socket.IO
initSocket(httpServer);

// ---------------- MIDDLEWARE ----------------
app.use(
  cors({
    origin: [
      "http://localhost:4173",
      "http://localhost:5173",
      "https://rajeshsteelconcern.com",
      "https://console.rajeshsteelconcern.com",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], // Added OPTIONS
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Cache-Control",
      "Pragma",
      "Expires",
    ],
  }),
);

app.use(cookieParser());
app.set("trust proxy", 1);
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ extended: true, limit: "500mb" }));

app.use(healthCheck);

// ---------------- ROUTES ----------------
app.use("/api/v1/rajesh-steel/auth", authenticationRouter);
app.use("/api/v1/rajesh-steel/director-operations", directorOperationRouter);
app.use("/api/v1/rajesh-steel/tender-operations", tenderOperationRouter);
app.use("/api/v1/rajesh-steel/tender-costings", tenderCostingRouter);
app.use("/api/v1/rajesh-steel/labour-management", labourManagementRouter);
app.use("/api/v1/rajesh-steel/machine-management", machineRouter);
app.use("/api/v1/rajesh-steel/inhouse-production", inhouseProductionRouter);
app.use("/api/v1/rajesh-steel/labour-payment", labourPaymentRouter);
app.use("/api/v1/rajesh-steel/purchase-order", purchaseOrderRouter);
app.use("/api/v1/rajesh-steel/produced-item", productCatalogueRouter);
app.use("/api/v1/rajesh-steel/raw-materials", rawMaterialRouter);
app.use("/api/v1/rajesh-steel/raw-goods-purchase", purchaseRawGoodsRouter);
app.use("/api/v1/rajesh-steel/notifications", notificationRouter);
app.use("/api/v1/rajesh-steel/production-process", productionRouter);
app.use("/api/v1/rajesh-steel/manage-inventory", stockInventoryRouter);
app.use("/api/v1/rajesh-steel/inspection-process", inspectionRouter);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json("Welcome to Rajesh Steel Concern Server.");
});

//*------------- LEDGER SUGGETION ROUTER REGISTRATION -------------- //
const staticLedgerEndPoint = "/ledger/v1/rajesh-steel";

app.use(staticLedgerEndPoint, rawMaterialLedgerRouter);
app.use(staticLedgerEndPoint, productCatalogueLedgerRouter);
app.use(staticLedgerEndPoint, rawCostingSheetLedgerRouter);
app.use(staticLedgerEndPoint, purchaseOrderLedgerRouter);
app.use(staticLedgerEndPoint, vendorLedgerRouter);
app.use(staticLedgerEndPoint, machineListLedgerRouter);
app.use(staticLedgerEndPoint, factoryWorkerLedgerRouter);

// ---------------- ERROR HANDLER ----------------
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    res.status(500).send(err.message);
  } else if (err) {
    res.status(400).send((err as Error).message);
  } else {
    next();
  }
});

export { httpServer };
