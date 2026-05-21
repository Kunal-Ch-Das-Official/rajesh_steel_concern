"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../prisma"));
const getMachineInfoCtrl = async (req, res) => {
    try {
        const getAllMachineInfo = await prisma_1.default.machine_list.findMany({
            where: {
                isRemoved: false
            }
        });
        return res.status(200).json(getAllMachineInfo);
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = getMachineInfoCtrl;
