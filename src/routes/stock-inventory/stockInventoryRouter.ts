import { Router } from "express";
import updateProcessStock from "../../controllers/production-records/stocks/updateProcessStock";

const stockInventoryRouter = Router();


stockInventoryRouter.put("/quantity-achieved/proccess/:productionProcessId", updateProcessStock)



export default stockInventoryRouter;