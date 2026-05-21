"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const uuid_1 = require("uuid");
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../prisma"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const createdRes_1 = __importDefault(require("../../utils/responses/success-res/createdRes"));
const addMachineOnLedger_1 = require("../../ledgers/controllers/machine-ledger/addMachineOnLedger");
const addNewMachineCtrl = async (req, res) => {
    const { machineName } = req.body;
    try {
        if (!machineName) {
            return (0, badRequestRes_1.default)(res, "Machine name is require to proceed.");
        }
        const getPrevMachineName = await prisma_1.default.machine_list.findFirst({
            where: {
                machineName: machineName,
            },
        });
        if (getPrevMachineName) {
            return (0, badRequestRes_1.default)(res, "Provided machine name is already exist. You can't perform this task.");
        }
        else {
            const entryId = (0, uuid_1.v4)();
            const addNewMachine = await prisma_1.default.machine_list.create({
                data: {
                    id: entryId,
                    machineName: machineName,
                },
            });
            if (!addNewMachine) {
                return (0, notImplementedError_1.default)(res, "Unable to add new machine due to some internal server error. Please try again later.");
            }
            else {
                //* ---------------- ADD MACHINE TO LEDGER ---------------- /
                await (0, addMachineOnLedger_1.addMachineOnLedger)({
                    id: addNewMachine.id,
                    machineName: addNewMachine.machineName,
                });
                (0, createdRes_1.default)(res, "New machine details has been added successfully.");
            }
        }
    }
    catch (error) {
        (0, internalServerError_1.default)(res, error.message ||
            "Unable to add new machine due to some internal server error.");
    }
};
exports.default = addNewMachineCtrl;
