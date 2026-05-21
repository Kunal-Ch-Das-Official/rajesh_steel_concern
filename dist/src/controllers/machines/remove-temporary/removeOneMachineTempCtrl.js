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
const removeOneMachineTempCtrl = async (req, res) => {
    const { machineId } = req.params;
    try {
        const isMachineExist = await prisma_1.default.machine_list.findUnique({
            where: {
                id: machineId,
            },
        });
        if (!isMachineExist) {
            return (0, notFoundRes_1.default)(res, "Requested machine information was not found, please check the credential and try again.");
        }
        else {
            const updateStatus = await prisma_1.default.machine_list.update({
                where: {
                    id: machineId,
                },
                data: {
                    isRemoved: true,
                },
            });
            if (!updateStatus) {
                return (0, notImplementedError_1.default)(res, "Unable to remove machine information due to internal server error. Please try again later.");
            }
            else {
                (0, successRes_1.default)(res, "Requested machine information has been removed successfully.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to update requested machine information due to sone internal server error. Please try again later.");
    }
};
exports.default = removeOneMachineTempCtrl;
