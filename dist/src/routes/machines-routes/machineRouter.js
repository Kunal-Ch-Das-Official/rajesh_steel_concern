"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const addNewMachineCtrl_1 = __importDefault(require("../../controllers/machines/addNewMachineCtrl"));
const updateMachineCtrl_1 = __importDefault(require("../../controllers/machines/updateMachineCtrl"));
const getMachineInfoCtrl_1 = __importDefault(require("../../controllers/machines/getMachineInfoCtrl"));
const removeOneMachineTempCtrl_1 = __importDefault(require("../../controllers/machines/remove-temporary/removeOneMachineTempCtrl"));
const removeManyMachineTempCtrl_1 = __importDefault(require("../../controllers/machines/remove-temporary/removeManyMachineTempCtrl"));
const removeOneMachinePermtCtrl_1 = __importDefault(require("../../controllers/machines/remove-permanently/removeOneMachinePermtCtrl"));
const removeManyMachinePermtCtrl_1 = __importDefault(require("../../controllers/machines/remove-permanently/removeManyMachinePermtCtrl"));
const machineRouter = (0, express_1.Router)();
machineRouter.post("/new-machine", addNewMachineCtrl_1.default);
machineRouter.patch("/update-machine/:machineId", updateMachineCtrl_1.default);
machineRouter.get("/get-machines", getMachineInfoCtrl_1.default);
// Temporary Remove
machineRouter.delete("/temporary/remove-one/:machineId", removeOneMachineTempCtrl_1.default);
machineRouter.delete("/temporary/remove-many", removeManyMachineTempCtrl_1.default);
// Permanent Remove
machineRouter.delete("/permanent/remove-one/:machineId", removeOneMachinePermtCtrl_1.default);
machineRouter.delete("/permanent/remove-many", removeManyMachinePermtCtrl_1.default);
exports.default = machineRouter;
