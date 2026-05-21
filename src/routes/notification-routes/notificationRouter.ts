import { Router } from "express";
import fetchCostingNotificationCtrl from "../../controllers/notifications/costing-notifications/fetchCostingNotificationCtrl";
import roleAccessVerifier from "../../middleware/role-validator/roleAccessVerifier";

const notificationRouter = Router();

notificationRouter.get(
  "/costing-notifications",
  roleAccessVerifier(
    "EMPLOYEE",
    "DIRECTOR",
    "USER",
    "HUMAN_RESOURCE",
    "VENDOR"
  ),
  fetchCostingNotificationCtrl
);

export default notificationRouter;
