import { Router } from "express";
import addRawMaterialCtrl from "../../controllers/raw-materials/addRawMaterialCtrl";
import updateRawMaterialCtrl from "../../controllers/raw-materials/updateRawMaterialCtrl";
import fetchRawMaterialCtrl from "../../controllers/raw-materials/fetchRawMaterialCtrl";
import delOneRawMaterialTempCtrl from "../../controllers/raw-materials/remove-temporary/delOneRawMaterialTempCtrl";
import delManyRawMaterialTempCtrl from "../../controllers/raw-materials/remove-temporary/delManyRawMaterialTempCtrl";
import delOneRawMaterialPermtCtrl from "../../controllers/raw-materials/remove-permanent/delOneRawMaterialPermtCtrl";
import delManyRawMaterialPermtCtrl from "../../controllers/raw-materials/remove-permanent/delManyRawMaterialPermtCtrl";

const rawMaterialRouter = Router();

rawMaterialRouter.post("/list-new", addRawMaterialCtrl);

rawMaterialRouter.patch("/update-item/:itemId", updateRawMaterialCtrl);

rawMaterialRouter.get("/fetch-all", fetchRawMaterialCtrl);

rawMaterialRouter.get("/fetch/:itemId", fetchRawMaterialCtrl);

rawMaterialRouter.delete(
  "/remove-one/temporary/:itemId",
  delOneRawMaterialTempCtrl
);

rawMaterialRouter.delete("/remove-many/temporary", delManyRawMaterialTempCtrl);

rawMaterialRouter.delete(
  "/remove-one/permanent/:itemId",
  delOneRawMaterialPermtCtrl
);

rawMaterialRouter.delete("/remove-many/permanent", delManyRawMaterialPermtCtrl);

export default rawMaterialRouter;
