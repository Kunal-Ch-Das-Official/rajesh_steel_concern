"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const delManyTenderDocsTempCtrl = async (req, res) => {
    const { document_ids } = req.body;
    if (!Array.isArray(document_ids)) {
        return (0, badRequestRes_1.default)(res, "Requested document ids are missing. Document ids are required to proceed.");
    }
    else {
        let deleteResponse;
        const removeDocuments = async (requireId) => {
            const findRequestedDocs = await prisma_1.default.tender_documents.findUnique({
                where: {
                    id: requireId,
                },
            });
            if (!findRequestedDocs) {
                return (0, notFoundRes_1.default)(res, "Requested document is not exist, or something went wrong.");
            }
            else {
                return await prisma_1.default.tender_documents.update({
                    where: {
                        id: requireId,
                    },
                    data: {
                        isRemoved: true,
                    },
                });
            }
        };
        for (let i = 0; i < document_ids.length; i++) {
            deleteResponse = await removeDocuments(document_ids[i]);
        }
        if (!deleteResponse) {
            return (0, notImplementedError_1.default)(res, "Something went wrong, please try again later.");
        }
        else {
            return (0, successRes_1.default)(res, "Requested item has been removed.");
        }
    }
};
exports.default = delManyTenderDocsTempCtrl;
