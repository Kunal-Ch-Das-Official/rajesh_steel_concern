import { Router } from "express";
import addNewMachineCtrl from "../../controllers/machines/addNewMachineCtrl";
import updateMachineCtrl from "../../controllers/machines/updateMachineCtrl";
import getMachineInfoCtrl from "../../controllers/machines/getMachineInfoCtrl";
import removeOneMachineTempCtrl from "../../controllers/machines/remove-temporary/removeOneMachineTempCtrl";
import removeManyMachineTempCtrl from "../../controllers/machines/remove-temporary/removeManyMachineTempCtrl";
import removeOneMachinePermtCtrl from "../../controllers/machines/remove-permanently/removeOneMachinePermtCtrl";
import removeManyMachinePermtCtrl from "../../controllers/machines/remove-permanently/removeManyMachinePermtCtrl";

const machineRouter = Router();

machineRouter.post("/new-machine", addNewMachineCtrl);

machineRouter.patch("/update-machine/:machineId", updateMachineCtrl);

machineRouter.get("/get-machines", getMachineInfoCtrl);

// Temporary Remove
machineRouter.delete(
  "/temporary/remove-one/:machineId",
  removeOneMachineTempCtrl
);

machineRouter.delete("/temporary/remove-many", removeManyMachineTempCtrl);

// Permanent Remove
machineRouter.delete(
  "/permanent/remove-one/:machineId",
  removeOneMachinePermtCtrl
);

machineRouter.delete("/permanent/remove-many", removeManyMachinePermtCtrl);

export default machineRouter;
