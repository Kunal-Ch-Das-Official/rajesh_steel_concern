"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const updateConsigneeCtrl = async (req, res) => {
    const { consigneeId } = req.query;
    const { location, state, quantity, rate, } = req.body;
    try {
        // Ensure consigneeId is a string
        const consigneeIdStr = Array.isArray(consigneeId)
            ? consigneeId[0]
            : consigneeId;
        if (typeof consigneeIdStr !== "string") {
            return (0, notFoundRes_1.default)(res, "Invalid lprId provided.");
        }
        const fetchConsigneeDetails = await prisma_1.default.consignee_details.findUnique({
            where: {
                id: consigneeIdStr,
            },
        });
        if (!fetchConsigneeDetails) {
            return (0, notFoundRes_1.default)(res, "Requested consignee information with the given id does not exist.");
        }
        else {
            const newLocation = !location ? fetchConsigneeDetails.location : location;
            const newState = !state ? fetchConsigneeDetails.state : state;
            const newQuantity = !quantity ? fetchConsigneeDetails.quantity : quantity;
            const newRate = !rate ? fetchConsigneeDetails.rate : rate;
            const updateConsigneeDetails = await prisma_1.default.consignee_details.update({
                where: {
                    id: consigneeIdStr,
                },
                data: {
                    location: newLocation,
                    state: newState,
                    quantity: newQuantity,
                    rate: newRate,
                    updatedAt: new Date(),
                },
            });
            if (!updateConsigneeDetails) {
                return (0, notImplementedError_1.default)(res, "Unable to update provided details due to some technical error. Please try again later.");
            }
            else {
                return (0, successRes_1.default)(res, "Requested resources has been successfully updated.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = updateConsigneeCtrl;
