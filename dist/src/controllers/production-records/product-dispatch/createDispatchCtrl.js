"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../../prisma"));
const cloudUploader_1 = __importDefault(require("../../../helper/asset-handler/cloudUploader"));
const client_2 = require("@prisma/client/runtime/client");
const createDispatchCtrl = async (req, res) => {
    const { purchaseOrderId } = req.params;
    const files = req.files;
    const { dispatchNumber, transportProvider, vehicleNumber, lrNumber, driverContact, estimatedArrival, items, remarks, documentTypes, // 👈 NEW
     } = req.body;
    let uploadedDocs = [];
    try {
        // 🔹 Validate PO
        if (!purchaseOrderId) {
            return res.status(400).json({ error: "Purchase Order ID is required" });
        }
        const po = await prisma_1.default.purchase_orders.findUnique({
            where: { id: purchaseOrderId },
        });
        if (!po) {
            return res.status(404).json({ error: "Purchase Order not found" });
        }
        // 🔹 Parse Items
        const parsedItems = typeof items === "string" ? JSON.parse(items) : items;
        if (!Array.isArray(parsedItems) || parsedItems.length === 0) {
            return res.status(400).json({ error: "Dispatch items required" });
        }
        // 🔹 Parse Document Types
        const parsedDocTypes = documentTypes
            ? JSON.parse(documentTypes)
            : [];
        // 🔹 Upload Files (OUTSIDE TX)
        if (files === null || files === void 0 ? void 0 : files.length) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const upload = await (0, cloudUploader_1.default)(file, "dispatch-documents");
                if (!upload)
                    continue;
                uploadedDocs.push({
                    type: parsedDocTypes[i] || client_1.DocumentType.INVOICE,
                    url: upload.accessUrl,
                    publicId: upload.publicId,
                });
            }
        }
        // 🔥 TRANSACTION START
        const result = await prisma_1.default.$transaction(async (tx) => {
            var _a;
            // 🔹 STOCK VALIDATION FIRST (no partial deduction risk)
            const stockRecords = await Promise.all(parsedItems.map((item) => tx.produced_item_stock.findUnique({
                where: { productId: item.productId },
            })));
            parsedItems.forEach((item, index) => {
                const stock = stockRecords[index];
                if (!stock || stock.availableQtyNos < new client_2.Decimal(item.quantity)) {
                    throw new Error(`Insufficient stock for product ${item.productId}`);
                }
            });
            // 🔹 STOCK UPDATE + HISTORY
            for (const item of parsedItems) {
                const updatedStock = await tx.produced_item_stock.update({
                    where: { productId: item.productId },
                    data: {
                        availableQtyNos: { decrement: item.quantity },
                        availableQtyKgs: { decrement: item.qtyKgs || 0 },
                    },
                });
                await tx.ready_stock_activity_history.create({
                    data: {
                        activityType: client_1.ActivityType.DISPATCH,
                        producedItemStockId: updatedStock.id,
                        activityQtyNos: item.quantity,
                        activityQtyKgs: item.qtyKgs || 0,
                        itemMovedFrom: "READY_STOCK",
                        itemMovedTo: `DISPATCH #${dispatchNumber}`,
                    },
                });
            }
            // 🔹 CREATE DISPATCH
            return tx.product_dispatch.create({
                data: {
                    dispatchNumber,
                    purchaseOrderId,
                    transportProvider,
                    vehicleNumber,
                    lrNumber,
                    driverContact,
                    estimatedArrival: estimatedArrival
                        ? new Date(estimatedArrival)
                        : null,
                    remarks,
                    status: client_1.DispatchStatus.CREATED,
                    items: {
                        createMany: {
                            data: parsedItems.map((item) => ({
                                productId: item.productId,
                                quantity: item.quantity,
                                unitOfMeasure: item.unitOfMeasure || "NOS",
                            })),
                        },
                    },
                    documents: uploadedDocs.length
                        ? {
                            createMany: { data: uploadedDocs },
                        }
                        : undefined,
                    statusLogs: {
                        create: {
                            status: client_1.DispatchStatus.CREATED,
                            changedBy: ((_a = req.currentUser) === null || _a === void 0 ? void 0 : _a.id) || "SYSTEM",
                            comment: "Dispatch created",
                        },
                    },
                },
                include: {
                    items: true,
                    documents: true,
                    statusLogs: true,
                },
            });
        });
        return res.status(201).json({
            success: true,
            message: "Dispatch created successfully",
            data: result,
        });
    }
    catch (error) {
        console.error("Dispatch Error:", error);
        // 🔥 OPTIONAL CLEANUP (VERY IMPORTANT IN PROD)
        // delete uploadedDocs from cloud if needed
        return res.status(500).json({
            success: false,
            error: error.message || "Internal Server Error",
        });
    }
};
exports.default = createDispatchCtrl;
