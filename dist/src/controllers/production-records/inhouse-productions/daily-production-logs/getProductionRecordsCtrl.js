"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../../../prisma"));
const internalServerError_1 = __importDefault(require("../../../../utils/responses/server-error/internalServerError"));
const getProductionRecordsCtrl = async (req, res) => {
    const { recordId } = req.params;
    try {
        if (recordId) {
            // Fetch a specific record with all related data
            const fetchRequestedRecord = await prisma_1.default.inhouse_production.findUnique({
                where: {
                    id: recordId,
                    isRemoved: false, // assuming this field exists
                },
                include: {
                    workingLabours: {
                        include: {
                            machine: true,
                            labour: true, // includes labour_details data
                        },
                    },
                },
            });
            return res.status(200).json(fetchRequestedRecord);
        }
        // Fetch all records if no ID is provided
        const fetchAllRecords = await prisma_1.default.inhouse_production.findMany({
            where: {
                isRemoved: false, // assuming this field exists
            },
            include: {
                workingLabours: {
                    include: {
                        labour: true,
                        machine: true,
                    },
                },
            },
            orderBy: {
                createdAt: "asc",
            },
        });
        return res.status(200).json(fetchAllRecords);
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later.");
    }
};
exports.default = getProductionRecordsCtrl;
