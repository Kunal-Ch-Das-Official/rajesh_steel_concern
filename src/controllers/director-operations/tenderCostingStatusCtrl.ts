import { Request, Response } from "express";
import prisma from "../../prisma";
import { v4 as uuid } from "uuid";

import internalServerError from "../../utils/responses/server-error/internalServerError";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import unprocessableRes from "../../utils/responses/client-error/unprocessableRes";
import unauthorizedRes from "../../utils/responses/client-error/unauthorizedRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import successRes from "../../utils/responses/success-res/successRes";

import { NotificationService } from "../../notification-engine/NotificationService";
import { sendPushToUsers } from "../../notification-engine/services/sendPushToUsers";

const tenderCostingStatusCtrl = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { costingId }:{costingId?: string} = req.params;
  const {
    costingDecision,
    rejectionMessage,
  }: {
    costingDecision: "APPROVED" | "REJECTED";
    rejectionMessage?: string | null;
  } = req.body;

  try {
    /* -------------------- BASIC VALIDATIONS -------------------- */

    if (!costingId) {
      return badRequestRes(
        res,
        "Please provide costing reference id to proceed."
      );
    }

    if (!req.currentUser) {
      return unauthorizedRes(
        res,
        "Please sign in to proceed. Requested user is not authorized."
      );
    }

    if (!["APPROVED", "REJECTED"].includes(costingDecision)) {
      return badRequestRes(res, "Invalid costing decision.");
    }

    if (costingDecision === "REJECTED" && !rejectionMessage) {
      return badRequestRes(res, "Please provide rejection reason to proceed.");
    }

    /* -------------------- CHECK COSTING EXIST -------------------- */

    const costingSheet = await prisma.tender_costing.findUnique({
      where: { id: costingId },
    });

    if (!costingSheet) {
      return notFoundRes(res, "Requested tender costing sheet was not found.");
    }

    /* -------------------- AUTHORIZATION -------------------- */

    const { role, id: userId, fullName } = req.currentUser;

    if (role !== "DIRECTOR") {
      return unprocessableRes(
        res,
        "Only director can update the status of costings."
      );
    }

    /* -------------------- STORE APPROVAL DECISION -------------------- */

    const approvalDecision = await prisma.costing_approval_decision.create({
      data: {
        id: uuid(),
        approvalStatus: costingDecision,
        rejectionMessage: rejectionMessage ?? null,
        operationDoneBy: userId,
        costingId,
      },
    });

    if (!approvalDecision) {
      return notImplementedError(
        res,
        "Unable to store costing decision. Please try again later."
      );
    }

    /* -------------------- UPDATE COSTING SHEET -------------------- */

    const updatedCosting = await prisma.tender_costing.update({
      where: { id: costingId },
      data: {
        isApproved: costingDecision === "APPROVED",
        approvedBy: fullName,
        amendment: false
      },
    });

    if (!updatedCosting) {
      return notImplementedError(
        res,
        "Unable to update costing sheet. Please try again later."
      );
    }

    /* -------------------- FETCH EMPLOYEES -------------------- */

    const employees = await prisma.users_data.findMany({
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
      return unprocessableRes(
        res,
        "No active employees found for costing notifications."
      );
    }

    /* -------------------- NOTIFICATIONS -------------------- */

    const isApproved = costingDecision === "APPROVED";

    await NotificationService.send({
      title: isApproved ? "Congratulations!" : "Sorry to Inform!",
      message: isApproved
        ? `The costing sheet for ${costingSheet.costingFor} has been approved by the director.`
        : `The costing sheet for ${costingSheet.costingFor} was rejected. Reason: ${rejectionMessage}`,
      type: isApproved === true ? "SUCCESS" : "ERROR",
      roles: employees.map((e) => e.role),
      userIds: employees.map((e) => e.id),
    });

    await sendPushToUsers(
      employees.map((e) => e.id),
      {
        title: "Rajesh Steel Concern",
        message: isApproved
          ? "Costing sheet approved successfully."
          : "Costing sheet has been rejected.",
        url: "/",
      }
    );

    /* -------------------- SUCCESS -------------------- */

    return successRes(res, "Costing status updated successfully.");
  } catch (error: unknown) {
    return internalServerError(
      res,
      (error as Error)?.message ||
        "Something went wrong. Please try again later."
    );
  }
};

export default tenderCostingStatusCtrl;
