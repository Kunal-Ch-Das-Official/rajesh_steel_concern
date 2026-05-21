"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../../../../utils/responses/server-error/internalServerError"));
const tempDelProductionRecordOneCtrl = async (req, res) => {
    const { recordId } = req.params;
    try {
        const fetchRequestedRecord = await prisma_1.default.inhouse_production.findUnique({
            where: {
                id: recordId,
            },
        });
        if (!fetchRequestedRecord) {
            return (0, notFoundRes_1.default)(res, "Requested production record details was not found. Please provide valid credential.");
        }
        else {
            const updateStatus = await prisma_1.default.inhouse_production.update({
                where: {
                    id: recordId,
                },
                data: {
                    isRemoved: true,
                },
            });
            if (!updateStatus) {
                return (0, notImplementedError_1.default)(res, "Unable to remove requested production records due to some internal server error.");
            }
            else {
                return (0, successRes_1.default)(res, "Requested production record has been removed from this portal.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to remove requested record due to some internal server error");
    }
};
exports.default = tempDelProductionRecordOneCtrl;
