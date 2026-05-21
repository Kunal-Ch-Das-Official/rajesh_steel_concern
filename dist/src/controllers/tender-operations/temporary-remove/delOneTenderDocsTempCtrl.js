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
const delOneTenderDocsTempCtrl = async (req, res) => {
    const { docsId } = req.params;
    if (!docsId) {
        return (0, badRequestRes_1.default)(res, "Document Id is missing, please provide document id to continue.");
    }
    else {
        const isDocumentExist = await prisma_1.default.tender_documents.findUnique({
            where: {
                id: docsId,
            },
        });
        if (!isDocumentExist) {
            return (0, notFoundRes_1.default)(res, "Request document was not found, or something went wrong.");
        }
        else {
            const changeStatus = await prisma_1.default.tender_documents.update({
                where: {
                    id: docsId,
                },
                data: {
                    isRemoved: true,
                },
            });
            if (!changeStatus) {
                return (0, notImplementedError_1.default)(res, "Unable to remove requested document due to some internal server error.");
            }
            else {
                return (0, successRes_1.default)(res, "Requested document has been removed successfully.");
            }
        }
    }
};
exports.default = delOneTenderDocsTempCtrl;
