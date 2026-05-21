import { Router } from "express";
import userAccountStatusCtrl from "../../controllers/director-operations/userAccountStatusCtrl";
import removeSingleUserPermtCtrl from "../../controllers/director-operations/permanent-remove/removeSingleUserPermtCtrl";
import removeManyUsersPermtCtrl from "../../controllers/director-operations/permanent-remove/removeManyUsersPermtCtrl";
import removeSingleUserTempCtrl from "../../controllers/director-operations/temporary-remove/removeSingleUserTempCtrl";
import removeManyUsersTempCtrl from "../../controllers/director-operations/temporary-remove/removeManyUsersTempCtrl";
import roleAccessVerifier from "../../middleware/role-validator/roleAccessVerifier";
import tenderCostingStatusCtrl from "../../controllers/director-operations/tenderCostingStatusCtrl";

const directorOperationRouter = Router();

// Update response status of users
directorOperationRouter.patch(
  "/users/account-response/:userId",
  roleAccessVerifier("DIRECTOR"),
  userAccountStatusCtrl
);

// Remove single users permanently
directorOperationRouter.delete(
  "/remove-users/permanent/:userId",
  // roleAccessVerifier("EMPLOYEE"),
  removeSingleUserPermtCtrl
);

// Remove many users permanently
directorOperationRouter.delete(
  "/remove-users/permanent",
  // roleAccessVerifier("EMPLOYEE"),
  removeManyUsersPermtCtrl
);

// Remove single user temporary
directorOperationRouter.delete(
  "/remove-users/temporary/:userId",
  removeSingleUserTempCtrl
);

// Remove many users temporary
directorOperationRouter.delete(
  "/remove-users/temporary",
  // roleAccessVerifier("EMPLOYEE"),
  removeManyUsersTempCtrl
);

directorOperationRouter.post(
  "/tender-costing/response/:costingId",
  roleAccessVerifier("DIRECTOR"),
  tenderCostingStatusCtrl
);

export default directorOperationRouter;
