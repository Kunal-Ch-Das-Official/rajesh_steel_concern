"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../../utils/responses/client-error/notFoundRes"));
const uuid_1 = require("uuid");
const createdRes_1 = __importDefault(require("../../../../utils/responses/success-res/createdRes"));
const ensureValidDate = (d) => {
    if (Number.isNaN(d.getTime())) {
        throw new Error("Invalid date");
    }
    return d;
};
const geniricLabourJobCtrl = async (req, res) => {
    const { labourId, taskType, workingHour, dateOfWork, // This is currently a STRING from the request body
     } = req.body;
    if (!labourId || !taskType || !workingHour || !dateOfWork) {
        return (0, badRequestRes_1.default)(res, "All fields are required...");
    }
    try {
        // FIX: Convert the string back to a Date object
        const dateObject = new Date(dateOfWork);
        const isValidLabour = await prisma_1.default.labour_details.findUnique({
            where: { id: labourId },
        });
        if (!isValidLabour) {
            return (0, notFoundRes_1.default)(res, "Labour details was not found.");
        }
        const dailyLabourJobEntry = await prisma_1.default.inhouse_production_labour.create({
            data: {
                id: (0, uuid_1.v4)(),
                labourId: labourId,
                taskType: taskType,
                workingHour: String(workingHour),
                dateOfWork: ensureValidDate(dateObject), // Now passing a real Date object
            },
        });
        return (0, createdRes_1.default)(res, "Labour job entry has been successfully created.");
    }
    catch (error) {
        // This catches the "Invalid date" error thrown by ensureValidDate
        return (0, badRequestRes_1.default)(res, error.message || "Invalid data provided.");
    }
};
exports.default = geniricLabourJobCtrl;
