"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const uuid_1 = require("uuid");
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const addNewWorkerOnLedger_1 = require("../../../ledgers/controllers/factory-worker-ledger/addNewWorkerOnLedger");
const addNewLabourCtrl = async (req, res) => {
    const { labourName, phoneNumber, dailyWage, isFixedWage, } = req.body;
    try {
        if (!labourName && !phoneNumber && !dailyWage && !isFixedWage) {
            return (0, badRequestRes_1.default)(res, "All fields are require to proceed.");
        }
        else {
            if (phoneNumber.length !== 10)
                return (0, unprocessableRes_1.default)(res, "Provided phone number seems invalid. Please check once again before submitting.");
            const labourId = (0, uuid_1.v4)();
            const addNewLabour = await prisma_1.default.labour_details.create({
                data: {
                    id: labourId,
                    labourName: labourName,
                    phoneNumber: phoneNumber,
                    dailyWage: dailyWage,
                    isFixedWage,
                },
            });
            if (!addNewLabour) {
                return (0, notImplementedError_1.default)(res, "Unable to add new labour data due to some internal server error.");
            }
            else {
                //* ----------------- Add labour details on ledger ----------------------
                await (0, addNewWorkerOnLedger_1.addNewWorkerOnLedger)({
                    id: addNewLabour.id,
                    labourName: addNewLabour.labourName,
                    phoneNumber: addNewLabour.phoneNumber,
                    dailyWage: addNewLabour.dailyWage,
                    isFixedWage: addNewLabour.isFixedWage,
                });
                (0, createdRes_1.default)(res, "New labour added successfully.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to add new labour due to some technical server issue.");
    }
};
exports.default = addNewLabourCtrl;
