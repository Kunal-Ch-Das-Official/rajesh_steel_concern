import { Router } from "express";
import addNewLabourCtrl from "../../controllers/employee-management/labours/addNewLabourCtrl";
import updateLabourDetailsCtrl from "../../controllers/employee-management/labours/updateLabourDetailsCtrl";
import getLabourDataCtrl from "../../controllers/employee-management/labours/getLabourDataCtrl";
import removeOneLabourTempCtrl from "../../controllers/employee-management/labours/temporary-remove/removeOneLabourTempCtrl";
import deleteManyLabourDetailsTempCtrl from "../../controllers/employee-management/labours/temporary-remove/deleteManyLabourDetailsTempCtrl";
import removeOneLabourPermtCtrl from "../../controllers/employee-management/labours/permanent-remove/removeOneLabourPermtCtrl";
import removeManyLabourDetailsPermtCtrl from "../../controllers/employee-management/labours/permanent-remove/removeManyLabourDetailsPermtCtrl";
import geniricLabourJobCtrl from "../../controllers/employee-management/labours/work/geniricLabourJobCtrl";
import fetchLaboursTasksCtrl from "../../controllers/employee-management/labours/work/fetchLaboursTasksCtrl";

const labourManagementRouter = Router();

labourManagementRouter.post("/add-new", addNewLabourCtrl);

labourManagementRouter.patch("/update/:labourId", updateLabourDetailsCtrl);

labourManagementRouter.get("/fetch/:labourId", getLabourDataCtrl);

labourManagementRouter.get("/fetch", getLabourDataCtrl);

labourManagementRouter.delete(
  "/remove-temporary/single/:labourId",
  removeOneLabourTempCtrl
);

labourManagementRouter.delete(
  "/remove-temporary/many",
  deleteManyLabourDetailsTempCtrl
);

labourManagementRouter.delete(
  "/remove-permanent/single/:labourId",
  removeOneLabourPermtCtrl
);

labourManagementRouter.delete(
  "/remove-permanent/many",
  removeManyLabourDetailsPermtCtrl
);

labourManagementRouter.post("/geniric-labour-job", geniricLabourJobCtrl);

labourManagementRouter.get("/fetch-labour-job", fetchLaboursTasksCtrl)

export default labourManagementRouter;
