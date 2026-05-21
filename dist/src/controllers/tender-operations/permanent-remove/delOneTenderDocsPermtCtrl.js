"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const unprocessableRes_1 = __importDefault(require("../../../utils/responses/client-error/unprocessableRes"));
const prisma_1 = __importDefault(require("../../../prisma"));
// or if your prisma client file is inside src/prisma/client.ts
const badRequestRes_1 = __importDefault(require("../../../utils/responses/client-error/badRequestRes"));
const cloudDestroyer_1 = __importDefault(require("../../../helper/asset-handler/cloudDestroyer"));
const delOneTenderDocsPermtCtrl = async (req, res) => {
    const { docs_id } = req.params;
    if (!docs_id) {
        return (0, unprocessableRes_1.default)(res, "Documents unique id is missing, Can't perform without id");
    }
    else {
        const isDocsExist = await prisma_1.default.tender_documents.findUnique({
            where: {
                id: docs_id,
            },
            include: { othersQuote: true },
        });
        if (isDocsExist && isDocsExist.isRemoved !== true) {
            return (0, badRequestRes_1.default)(res, "Requested documents was not removed from portal, this task can't be proceed");
        }
        else {
            const pdfDocs = isDocsExist === null || isDocsExist === void 0 ? void 0 : isDocsExist.tenderFile;
            pdfDocs &&
                (await (0, cloudDestroyer_1.default)(pdfDocs.publicId).catch((err) => {
                    console.log(`Cloud docs was'nt removed due to ${err.message}`);
                }));
            // permanently delete the record from DB
            await prisma_1.default.tender_documents.delete({
                where: {
                    id: docs_id,
                },
                include: { othersQuote: true },
            });
            return (res
                .status(200)
                .json({ message: "Requested documents permanently removed" }));
        }
    }
};
exports.default = delOneTenderDocsPermtCtrl;
