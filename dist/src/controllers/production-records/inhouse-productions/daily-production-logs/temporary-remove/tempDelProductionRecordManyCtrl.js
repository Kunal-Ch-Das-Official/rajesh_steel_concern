"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../../../prisma"));
const badRequestRes_1 = __importDefault(require("../../../../../utils/responses/client-error/badRequestRes"));
const notFoundRes_1 = __importDefault(require("../../../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../../../utils/responses/success-res/successRes"));
const internalServerError_1 = __importDefault(require("../../../../../utils/responses/server-error/internalServerError"));
const tempDelProductionRecordManyCtrl = async (req, res) => {
    const { recordIds } = req.body;
    try {
        if (!Array.isArray(recordIds)) {
            return (0, badRequestRes_1.default)(res, `The provided type of ids is ${typeof recordIds}. Expecting an array.`);
        }
        else {
            let deleteResponse;
            const removeProductionRecords = async (requireId) => {
                const findRequestedRecord = await prisma_1.default.inhouse_production.findUnique({
                    where: {
                        id: requireId,
                    },
                });
                if (!findRequestedRecord) {
                    return (0, notFoundRes_1.default)(res, "Requested production record is not exist, or something went wrong.");
                }
                else {
                    return await prisma_1.default.inhouse_production.update({
                        where: {
                            id: requireId,
                        },
                        data: {
                            isRemoved: true,
                        },
                    });
                }
            };
            for (let i = 0; i < recordIds.length; i++) {
                deleteResponse = await removeProductionRecords(recordIds[i]);
            }
            if (!deleteResponse) {
                return (0, notImplementedError_1.default)(res, "Something went wrong, please try again later.");
            }
            else {
                return (0, successRes_1.default)(res, "Requested item has been removed.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = tempDelProductionRecordManyCtrl;
