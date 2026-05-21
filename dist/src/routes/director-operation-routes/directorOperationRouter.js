"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userAccountStatusCtrl_1 = __importDefault(require("../../controllers/director-operations/userAccountStatusCtrl"));
const removeSingleUserPermtCtrl_1 = __importDefault(require("../../controllers/director-operations/permanent-remove/removeSingleUserPermtCtrl"));
const removeManyUsersPermtCtrl_1 = __importDefault(require("../../controllers/director-operations/permanent-remove/removeManyUsersPermtCtrl"));
const removeSingleUserTempCtrl_1 = __importDefault(require("../../controllers/director-operations/temporary-remove/removeSingleUserTempCtrl"));
const removeManyUsersTempCtrl_1 = __importDefault(require("../../controllers/director-operations/temporary-remove/removeManyUsersTempCtrl"));
const roleAccessVerifier_1 = __importDefault(require("../../middleware/role-validator/roleAccessVerifier"));
const tenderCostingStatusCtrl_1 = __importDefault(require("../../controllers/director-operations/tenderCostingStatusCtrl"));
const directorOperationRouter = (0, express_1.Router)();
// Update response status of users
directorOperationRouter.patch("/users/account-response/:userId", (0, roleAccessVerifier_1.default)("DIRECTOR"), userAccountStatusCtrl_1.default);
// Remove single users permanently
directorOperationRouter.delete("/remove-users/permanent/:userId", 
// roleAccessVerifier("EMPLOYEE"),
removeSingleUserPermtCtrl_1.default);
// Remove many users permanently
directorOperationRouter.delete("/remove-users/permanent", 
// roleAccessVerifier("EMPLOYEE"),
removeManyUsersPermtCtrl_1.default);
// Remove single user temporary
directorOperationRouter.delete("/remove-users/temporary/:userId", removeSingleUserTempCtrl_1.default);
// Remove many users temporary
directorOperationRouter.delete("/remove-users/temporary", 
// roleAccessVerifier("EMPLOYEE"),
removeManyUsersTempCtrl_1.default);
directorOperationRouter.post("/tender-costing/response/:costingId", (0, roleAccessVerifier_1.default)("DIRECTOR"), tenderCostingStatusCtrl_1.default);
exports.default = directorOperationRouter;
