"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpServer = void 0;
// src/server.ts
const express_1 = __importDefault(require("express"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const multer_1 = __importDefault(require("multer"));
const http_1 = require("http");
const cors_1 = __importDefault(require("cors"));
const authenticationRouter_1 = __importDefault(require("./routes/authentication-routes/authenticationRouter"));
const directorOperationRouter_1 = __importDefault(require("./routes/director-operation-routes/directorOperationRouter"));
const tenderOperations_1 = __importDefault(require("./routes/tender-operation-routes/tenderOperations"));
const tenderCostingRouter_1 = __importDefault(require("./routes/tender-operation-routes/tenderCostingRouter"));
const labourManagementRouter_1 = __importDefault(require("./routes/labour-management-routes/labourManagementRouter"));
const machineRouter_1 = __importDefault(require("./routes/machines-routes/machineRouter"));
const inhouseProductionRouter_1 = __importDefault(require("./routes/inhouse-production-routes/inhouseProductionRouter"));
const labourPaymentRouter_1 = __importDefault(require("./routes/labour-payment-routes/labourPaymentRouter"));
const purchaseOrderRouter_1 = __importDefault(require("./routes/purchase-order-routes/purchaseOrderRouter"));
const producedItemsRouter_1 = __importDefault(require("./routes/produced-items-routes/producedItemsRouter"));
const healthCheck_1 = __importDefault(require("./routes/healthCheck"));
const rawMaterialRouter_1 = __importDefault(require("./routes/raw-material-routes/rawMaterialRouter"));
const purchaseRawGoodsRouter_1 = __importDefault(require("./routes/purchase-raw-goods-routes/purchaseRawGoodsRouter"));
const socket_1 = require("./middleware/socket/socket");
const notificationRouter_1 = __importDefault(require("./routes/notification-routes/notificationRouter"));
const productionRouter_1 = __importDefault(require("./routes/productions-routes/productionRouter"));
const stockInventoryRouter_1 = __importDefault(require("./routes/stock-inventory/stockInventoryRouter"));
const rawMaterialLedgerRouter_1 = __importDefault(require("./ledgers/routes/raw-materials/rawMaterialLedgerRouter"));
const rawCostingSheetLedgerRouter_1 = __importDefault(require("./ledgers/routes/costing-sheet/rawCostingSheetLedgerRouter"));
const productCatalogueLedgerRouter_1 = __importDefault(require("./ledgers/routes/product-catalogue/productCatalogueLedgerRouter"));
const purchaseOrderLedgerRouter_1 = __importDefault(require("./ledgers/routes/purchase-order/purchaseOrderLedgerRouter"));
const vendorLedgerRouter_1 = __importDefault(require("./ledgers/routes/vendor/vendorLedgerRouter"));
const machineListLedgerRouter_1 = __importDefault(require("./ledgers/routes/machine-list/machineListLedgerRouter"));
const factoryWorkerLedgerRouter_1 = __importDefault(require("./ledgers/routes/factory-worker/factoryWorkerLedgerRouter"));
const inspectionRouter_1 = __importDefault(require("./routes/inspection-routes/inspectionRouter"));
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
exports.httpServer = httpServer;
// 🔥 Initialize Socket.IO
(0, socket_1.initSocket)(httpServer);
// ---------------- MIDDLEWARE ----------------
app.use((0, cors_1.default)({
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
}));
app.use((0, cookie_parser_1.default)());
app.set("trust proxy", 1);
app.use(express_1.default.json({ limit: "500mb" }));
app.use(express_1.default.urlencoded({ extended: true, limit: "500mb" }));
app.use(healthCheck_1.default);
// ---------------- ROUTES ----------------
app.use("/api/v1/rajesh-steel/auth", authenticationRouter_1.default);
app.use("/api/v1/rajesh-steel/director-operations", directorOperationRouter_1.default);
app.use("/api/v1/rajesh-steel/tender-operations", tenderOperations_1.default);
app.use("/api/v1/rajesh-steel/tender-costings", tenderCostingRouter_1.default);
app.use("/api/v1/rajesh-steel/labour-management", labourManagementRouter_1.default);
app.use("/api/v1/rajesh-steel/machine-management", machineRouter_1.default);
app.use("/api/v1/rajesh-steel/inhouse-production", inhouseProductionRouter_1.default);
app.use("/api/v1/rajesh-steel/labour-payment", labourPaymentRouter_1.default);
app.use("/api/v1/rajesh-steel/purchase-order", purchaseOrderRouter_1.default);
app.use("/api/v1/rajesh-steel/produced-item", producedItemsRouter_1.default);
app.use("/api/v1/rajesh-steel/raw-materials", rawMaterialRouter_1.default);
app.use("/api/v1/rajesh-steel/raw-goods-purchase", purchaseRawGoodsRouter_1.default);
app.use("/api/v1/rajesh-steel/notifications", notificationRouter_1.default);
app.use("/api/v1/rajesh-steel/production-process", productionRouter_1.default);
app.use("/api/v1/rajesh-steel/manage-inventory", stockInventoryRouter_1.default);
app.use("/api/v1/rajesh-steel/inspection-process", inspectionRouter_1.default);
app.get("/", (req, res) => {
    res.status(200).json("Welcome to Rajesh Steel Concern Server.");
});
//*------------- LEDGER SUGGETION ROUTER REGISTRATION -------------- //
const staticLedgerEndPoint = "/ledger/v1/rajesh-steel";
app.use(staticLedgerEndPoint, rawMaterialLedgerRouter_1.default);
app.use(staticLedgerEndPoint, productCatalogueLedgerRouter_1.default);
app.use(staticLedgerEndPoint, rawCostingSheetLedgerRouter_1.default);
app.use(staticLedgerEndPoint, purchaseOrderLedgerRouter_1.default);
app.use(staticLedgerEndPoint, vendorLedgerRouter_1.default);
app.use(staticLedgerEndPoint, machineListLedgerRouter_1.default);
app.use(staticLedgerEndPoint, factoryWorkerLedgerRouter_1.default);
// ---------------- ERROR HANDLER ----------------
app.use((err, req, res, next) => {
    if (err instanceof multer_1.default.MulterError) {
        res.status(500).send(err.message);
    }
    else if (err) {
        res.status(400).send(err.message);
    }
    else {
        next();
    }
});
