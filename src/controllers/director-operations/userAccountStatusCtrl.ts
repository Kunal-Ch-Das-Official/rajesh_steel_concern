import { Request, Response } from "express";
import internalServerError from "../../utils/responses/server-error/internalServerError";
import prisma from "../../prisma";
import notFoundRes from "../../utils/responses/client-error/notFoundRes";
import badRequestRes from "../../utils/responses/client-error/badRequestRes";
import notImplementedError from "../../utils/responses/server-error/notImplementedError";
import successRes from "../../utils/responses/success-res/successRes";
import sendAlertMail from "../../email/sendAlertMail";
import envConfig from "../../config/envConfig";
import unprocessableRes from "../../utils/responses/client-error/unprocessableRes";
import { addNewVendorLedger } from "../../ledgers/controllers/vendor-ledger/addNewVendorLedger";
const userAccountStatusCtrl = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { userId }: { userId?: string } = req.params;
  const {
    userRole,
    directorResponse,
  }: {
    userRole?: "DIRECTOR" | "EMPLOYEE" | "HUMAN_RESOURCE" | "VENDOR" | "USER";
    directorResponse?: "APPROVED" | "REJECTED";
  } = req.body;

  if (!req.currentUser) {
    return unprocessableRes(
      res,
      "Something went wrong, Logged-in users info missing.",
    );
  } else {
    try {
      if (!userRole || !directorResponse) {
        return <any>(
          badRequestRes(
            res,
            "Requested fields are missing, please check and try again",
          )
        );
      } else {
        const findUserData = await prisma.users_data.findUnique({
          where: {
            id: userId,
          },
        });

        if (!findUserData) {
          return <any>(
            notFoundRes(
              res,
              "Requested user is not exists, or something went wrong",
            )
          );
        } else {
          const approvedBy = req.currentUser.fullName;
          const updateUserData = await prisma.users_data.update({
            where: {
              id: userId,
            },
            data: {
              role: userRole,
              isActive: directorResponse === "APPROVED" ? true : false,
              directorResponse: directorResponse,
              respondBy: approvedBy,
              respondAt: new Date(),
            },
          });

          if (!updateUserData) {
            return <any>(
              notImplementedError(
                res,
                "Failed to approve the user, please try again.",
              )
            );
          } else {
            if (directorResponse === "APPROVED") {
              //* ---------- CREATE LEDGER ENTRY ----------- //
              if (userRole === "VENDOR") {
                await addNewVendorLedger({
                  id: updateUserData.id,
                  userName: updateUserData.userName,
                  fullName: updateUserData.fullName,
                  emailId: updateUserData.emailId,
                  isEmailVerified: updateUserData.isEmailVerified,
                  role: updateUserData.role,
                  directorResponse: updateUserData.directorResponse,
                  respondBy: approvedBy,
                  respondAt: new Date(),
                });
              }

              await sendAlertMail(
                findUserData.emailId,
                envConfig.SMTP_SENDER,
                "Account Approval Notification - Rajesh Steel Concern",
                `<p>Dear ${findUserData.fullName},</p><p>Welcome to Rajesh Steel Concern! We're glad to have you on board.</p>` +
                  `<p>This is a confirmation that your account has been successfully approved.</p>` +
                  `<p>If you did not initiate this approval, please contact our support team.</p>` +
                  `<p>Go and login</p>` +
                  `<p>Best regards,<br/>Rajesh Steel Concern Team</p>`,
              ).catch((err) => {
                console.error("Failed to send approval alert:", err.message); // Log error if email sending fails
              });
            } else {
              await sendAlertMail(
                findUserData.emailId,
                envConfig.SMTP_SENDER,
                "Account Rejection Notification - Rajesh Steel Concern",
                `<p>Dear ${findUserData.fullName},</p><p>We regret to inform you that your account registration with Rajesh Steel Concern has been rejected.</p>` +
                  `<p>If you have any questions or require further information, please feel free to contact our support team.</p>` +
                  `<p>Best regards,<br/>Rajesh Steel Concern Team</p>`,
              ).catch((err) => {
                console.error("Failed to send rejection alert:", err.message); // Log error if email sending fails
              });
            }

            return <any>successRes(res, "User status updated successfully.");
          }
        }
      }
    } catch (error: unknown) {
      return <any>internalServerError(res, (error as Error).message);
    }
  }
};

export default userAccountStatusCtrl;
