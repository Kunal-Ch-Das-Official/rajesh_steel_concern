"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const updateOthersLprCtrl = async (req, res) => {
    const { lprId } = req.query;
    const { companyName, place, zone, quotation, } = req.body;
    // Ensure lprId is a string
    const lprIdStr = Array.isArray(lprId) ? lprId[0] : lprId;
    if (typeof lprIdStr !== "string") {
        return (0, notFoundRes_1.default)(res, "Invalid lprId provided.");
    }
    const fetchPrevOthersLPR = await prisma_1.default.others_tender_quotation.findUnique({
        where: {
            id: lprIdStr,
        },
    });
    if (!fetchPrevOthersLPR) {
        return (0, notFoundRes_1.default)(res, "Requested costing record does not exist.");
    }
    else {
        const newCompanyName = !companyName
            ? fetchPrevOthersLPR.companyName
            : companyName;
        const newPlace = !place ? fetchPrevOthersLPR.place : place;
        const newZone = !zone ? fetchPrevOthersLPR.zone : zone;
        const newQuotation = !quotation ? fetchPrevOthersLPR.quotation : quotation;
        const updateRequestedLPR = await prisma_1.default.others_tender_quotation.update({
            where: {
                id: lprIdStr,
            },
            data: {
                companyName: newCompanyName,
                place: newPlace,
                zone: newZone,
                quotation: newQuotation,
                updatedAt: new Date(),
            },
        });
        if (!updateRequestedLPR) {
            return (0, notImplementedError_1.default)(res, "Unable to update requested resources due to some internal server error. Please try again later.");
        }
        else {
            return (0, successRes_1.default)(res, "Requested resources has been successfully updated.");
        }
    }
};
exports.default = updateOthersLprCtrl;
