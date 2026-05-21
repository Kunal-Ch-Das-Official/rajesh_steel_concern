"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../../prisma"));
const fetchLaboursTasksCtrl = async (req, res) => {
    try {
        const fetchLabourWorks = await prisma_1.default.inhouse_production_labour.findMany({
            include: {
                production: true,
                machine: true,
                labour: true,
            },
        });
        return res.status(200).json(fetchLabourWorks);
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message);
    }
};
exports.default = fetchLaboursTasksCtrl;
