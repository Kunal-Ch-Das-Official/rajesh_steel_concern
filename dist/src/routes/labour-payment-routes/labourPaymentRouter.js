"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const generatePaymentSheetCtrl_1 = __importDefault(require("../../controllers/labour-payment/generatePaymentSheetCtrl"));
const getAllLabourPaymentRecordCtrl_1 = __importDefault(require("../../controllers/labour-payment/getAllLabourPaymentRecordCtrl"));
const delPaymentRecordPermtCtrl_1 = __importDefault(require("../../controllers/labour-payment/delPaymentRecordPermtCtrl"));
const delPaymentRecordTempCtrl_1 = __importDefault(require("../../controllers/labour-payment/delPaymentRecordTempCtrl"));
const labourPaymentRouter = (0, express_1.Router)();
labourPaymentRouter.post("/generate-payment-sheet/:labourId", generatePaymentSheetCtrl_1.default);
labourPaymentRouter.get("/payment-sheet/:labourId", getAllLabourPaymentRecordCtrl_1.default);
labourPaymentRouter.delete("/remove-temporary/payment-sheet/:recordId", delPaymentRecordTempCtrl_1.default);
labourPaymentRouter.delete("/remove-permanent/payment-sheet/:recordId", delPaymentRecordPermtCtrl_1.default);
exports.default = labourPaymentRouter;
