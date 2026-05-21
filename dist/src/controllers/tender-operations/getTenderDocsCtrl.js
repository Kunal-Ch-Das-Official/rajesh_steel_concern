"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("../../prisma"));
const notFoundRes_1 = __importDefault(require("../../utils/responses/client-error/notFoundRes"));
const internalServerError_1 = __importDefault(require("../../utils/responses/server-error/internalServerError"));
const getTenderDocsCtrl = async (req, res) => {
    const { document_id, } = req.params;
    try {
        if (document_id) {
            const getReqDocs = await prisma_1.default.tender_documents.findUnique({
                where: {
                    id: document_id,
                },
                include: {
                    othersQuote: {
                        where: {
                            isRemoved: false,
                        },
                    },
                    consignee: {
                        where: {
                            isRemoved: false,
                        },
                    },
                    costings: {
                        where: {
                            isRemoved: false,
                        },
                        include: {
                            approvalDecision: true,
                        },
                    },
                },
            });
            if (!getReqDocs) {
                return (0, notFoundRes_1.default)(res, "Requested document was not found. Please try again later.");
            }
            else {
                if (getReqDocs.isRemoved === true) {
                    return (0, notFoundRes_1.default)(res, "Requested document has been removed. from this portal.");
                }
                else {
                    return res.status(200).json(getReqDocs);
                }
            }
        }
        else {
            const findAllTenderFile = await prisma_1.default.tender_documents.findMany({
                include: {
                    costings: true,
                    purchaseOrder: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
            });
            // Filter out removed data
            const filterOutdata = findAllTenderFile &&
                findAllTenderFile.filter((docs) => {
                    return docs.isRemoved === false;
                });
            return res.status(200).json(filterOutdata);
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Unable to fetch requested data due to some internal server error. Please try again later.");
    }
};
exports.default = getTenderDocsCtrl;
