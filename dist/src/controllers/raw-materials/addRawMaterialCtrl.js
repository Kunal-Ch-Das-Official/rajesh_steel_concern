"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const uuid_1 = require("uuid");
const prisma_1 = __importDefault(require("../../prisma"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const createdRes_1 = __importDefault(require("../../utils/responses/success-res/createdRes"));
const addNewRawMateialsLedger_1 = require("../../ledgers/controllers/raw-material-ledger/addNewRawMateialsLedger");
const client_1 = require("@prisma/client/runtime/client");
const isMaterialAlreadyExistHelper_1 = __importDefault(require("../../ledgers/controllers/raw-material-ledger/isMaterialAlreadyExistHelper"));
const addRawMaterialCtrl = async (req, res) => {
    const { itemName, ratePerKg, weightPerPcs, inwardCarriageCost, } = req.body;
    try {
        if (!itemName ||
            !ratePerKg ||
            !weightPerPcs ||
            inwardCarriageCost === null ||
            inwardCarriageCost === undefined) {
            return (0, badRequestRes_1.default)(res, "all fields are require to proceed. Please provide all fields to proceed.");
        }
        else {
            const entryId = (0, uuid_1.v4)();
            const addRecord = await prisma_1.default.raw_materials.create({
                data: {
                    id: entryId,
                    itemName: String(itemName),
                    ratePerKg: new client_1.Decimal(ratePerKg),
                    weightPerPcs: new client_1.Decimal(weightPerPcs),
                    inwardCarriageCharge: new client_1.Decimal(inwardCarriageCost),
                },
            });
            if (!addRecord) {
                return (0, notImplementedError_1.default)(res, "Unable to create new records due to some unexpected error. Please try again later.");
            }
            else {
                // Create Raw Material Stock
                const createRawMaterialStock = await prisma_1.default.raw_material_stock.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        rawMaterialId: addRecord.id,
                    },
                });
                if (!createRawMaterialStock) {
                    return (0, notImplementedError_1.default)(res, "Unable to create raw material stock record, Please try again, or contact to support.");
                }
                else {
                    const isRecordExist = await (0, isMaterialAlreadyExistHelper_1.default)(addRecord.id);
                    if (isRecordExist === false) {
                        //! Item ledger of raw material
                        await (0, addNewRawMateialsLedger_1.addNewRawMateialsLedger)({
                            id: addRecord.id,
                            itemName: addRecord.itemName,
                            ratePerKg: addRecord.ratePerKg,
                            weightPerPcs: addRecord.weightPerPcs,
                            inwardCharge: addRecord.inwardCarriageCharge,
                        });
                    }
                    return (0, createdRes_1.default)(res, "New raw material has been added successfully.");
                }
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, Please try again later.");
    }
};
exports.default = addRawMaterialCtrl;
