"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const uuid_1 = require("uuid");
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const badRequestRes_1 = __importDefault(require("../../utils/responses/client-error/badRequestRes"));
const unprocessableRes_1 = __importDefault(require("../../utils/responses/client-error/unprocessableRes"));
const unauthorizedRes_1 = __importDefault(require("../../utils/responses/client-error/unauthorizedRes"));
const notImplementedError_1 = __importDefault(require("../../utils/responses/server-error/notImplementedError"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const successRes_1 = __importDefault(require("../../utils/responses/success-res/successRes"));
const NotificationService_1 = require("../../notification-engine/NotificationService");
const sendPushToUsers_1 = require("../../notification-engine/services/sendPushToUsers");
const tenderCostingStatusCtrl = async (req, res) => {
    const { costingId } = req.params;
    const { costingDecision, rejectionMessage, } = req.body;
    try {
        /* -------------------- BASIC VALIDATIONS -------------------- */
        if (!costingId) {
            return (0, badRequestRes_1.default)(res, "Please provide costing reference id to proceed.");
        }
        if (!req.currentUser) {
            return (0, unauthorizedRes_1.default)(res, "Please sign in to proceed. Requested user is not authorized.");
        }
        if (!["APPROVED", "REJECTED"].includes(costingDecision)) {
            return (0, badRequestRes_1.default)(res, "Invalid costing decision.");
        }
        if (costingDecision === "REJECTED" && !rejectionMessage) {
            return (0, badRequestRes_1.default)(res, "Please provide rejection reason to proceed.");
        }
        /* -------------------- CHECK COSTING EXIST -------------------- */
        const costingSheet = await prisma_1.default.tender_costing.findUnique({
            where: { id: costingId },
        });
        if (!costingSheet) {
            return (0, notFoundRes_1.default)(res, "Requested tender costing sheet was not found.");
        }
        /* -------------------- AUTHORIZATION -------------------- */
        const { role, id: userId, fullName } = req.currentUser;
        if (role !== "DIRECTOR") {
            return (0, unprocessableRes_1.default)(res, "Only director can update the status of costings.");
        }
        /* -------------------- STORE APPROVAL DECISION -------------------- */
        const approvalDecision = await prisma_1.default.costing_approval_decision.create({
            data: {
                id: (0, uuid_1.v4)(),
                approvalStatus: costingDecision,
                rejectionMessage: rejectionMessage !== null && rejectionMessage !== void 0 ? rejectionMessage : null,
                operationDoneBy: userId,
                costingId,
            },
        });
        if (!approvalDecision) {
            return (0, notImplementedError_1.default)(res, "Unable to store costing decision. Please try again later.");
        }
        /* -------------------- UPDATE COSTING SHEET -------------------- */
        const updatedCosting = await prisma_1.default.tender_costing.update({
            where: { id: costingId },
            data: {
                isApproved: costingDecision === "APPROVED",
                approvedBy: fullName,
                amendment: false
            },
        });
        if (!updatedCosting) {
            return (0, notImplementedError_1.default)(res, "Unable to update costing sheet. Please try again later.");
        }
        /* -------------------- FETCH EMPLOYEES -------------------- */
        const employees = await prisma_1.default.users_data.findMany({
            where: {
                role: "EMPLOYEE",
                isActive: true,
            },
            select: {
                id: true,
                role: true,
            },
        });
        if (!employees.length) {
            return (0, unprocessableRes_1.default)(res, "No active employees found for costing notifications.");
        }
        /* -------------------- NOTIFICATIONS -------------------- */
        const isApproved = costingDecision === "APPROVED";
        await NotificationService_1.NotificationService.send({
            title: isApproved ? "Congratulations!" : "Sorry to Inform!",
            message: isApproved
                ? `The costing sheet for ${costingSheet.costingFor} has been approved by the director.`
                : `The costing sheet for ${costingSheet.costingFor} was rejected. Reason: ${rejectionMessage}`,
            type: isApproved === true ? "SUCCESS" : "ERROR",
            roles: employees.map((e) => e.role),
            userIds: employees.map((e) => e.id),
        });
        await (0, sendPushToUsers_1.sendPushToUsers)(employees.map((e) => e.id), {
            title: "Rajesh Steel Concern",
            message: isApproved
                ? "Costing sheet approved successfully."
                : "Costing sheet has been rejected.",
            url: "/",
        });
        /* -------------------- SUCCESS -------------------- */
        return (0, successRes_1.default)(res, "Costing status updated successfully.");
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, (error === null || error === void 0 ? void 0 : error.message) ||
            "Something went wrong. Please try again later.");
    }
};
exports.default = tenderCostingStatusCtrl;
