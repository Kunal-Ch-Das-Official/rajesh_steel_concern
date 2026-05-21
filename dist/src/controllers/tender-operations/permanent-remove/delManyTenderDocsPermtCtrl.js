"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const successRes_1 = __importDefault(require("../../../utils/responses/success-res/successRes"));
const cloudDestroyer_1 = __importDefault(require("../../../helper/asset-handler/cloudDestroyer"));
const delManyTenderDocsPermtCtrl = async (req, res) => {
    const { docs_id } = req.body;
    if (!docs_id || !Array.isArray(docs_id)) {
        return (0, badRequestRes_1.default)(res, "Requested document is invalid or something went wrong. Please try again later ");
    }
    else {
        const removeDocument = async (requireId) => {
            const isItemExist = await prisma_1.default.tender_documents.findUnique({
                where: {
                    id: requireId,
                },
            });
            if (!isItemExist) {
                return (0, notFoundRes_1.default)(res, "Requested document with the given id does not exist.");
            }
            else {
                if (!isItemExist || isItemExist.isRemoved === false) {
                    return (0, unprocessableRes_1.default)(res, "Requested document not been removed yet. Invalid request.");
                }
                else {
                    const tenderFiles = isItemExist.tenderFile;
                    tenderFiles &&
                        (await (0, cloudDestroyer_1.default)(tenderFiles.publicId).catch((err) => {
                            console.log(`Cloud docs was'nt removed due to ${err.message}`);
                        }));
                    return await prisma_1.default.tender_documents.delete({
                        where: {
                            id: requireId,
                        },
                        include: { othersQuote: true },
                    });
                }
            }
        };
        let removedResponse;
        for (let i = 0; i < docs_id.length; i++) {
            removedResponse = await removeDocument(docs_id[i]);
        }
        if (!removedResponse) {
            return (0, notImplementedError_1.default)(res, "Unable to remove requested document due to some internal server error, Please try again later.");
        }
        else {
            return (0, successRes_1.default)(res, "Requested document was permanently removed from our records.");
        }
    }
};
exports.default = delManyTenderDocsPermtCtrl;
