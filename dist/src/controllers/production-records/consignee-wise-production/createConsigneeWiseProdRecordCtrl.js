"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const internalServerError_1 = __importDefault(require("../../../utils/responses/server-error/internalServerError"));
const prisma_1 = __importDefault(require("../../../prisma"));
const notFoundRes_1 = __importDefault(require("../../../utils/responses/client-error/notFoundRes"));
const uuid_1 = require("uuid");
const dayExtractor_1 = __importDefault(require("../../../helper/day-extractor/dayExtractor"));
const notImplementedError_1 = __importDefault(require("../../../utils/responses/server-error/notImplementedError"));
const createdRes_1 = __importDefault(require("../../../utils/responses/success-res/createdRes"));
const createConsigneeWiseProdRecordCtrl = async (req, res) => {
    const { productionRecordId } = req.params;
    const { consigneeId, location, quantity, quantityType, startDate, deliveryDate, state, rate, } = req.body;
    try {
        const isProductionRecordExist = await prisma_1.default.production_record.findUnique({
            where: {
                id: productionRecordId,
            },
        });
        if (!isProductionRecordExist) {
            return (0, notFoundRes_1.default)(res, "Requested production record was not found. Please check the credential and try again.");
        }
        else {
            const createConsigneeWiseProd = await prisma_1.default.consignee_wise_production.create({
                data: {
                    id: (0, uuid_1.v4)(),
                    consigneeId: consigneeId,
                    location: location,
                    quantity: quantity,
                    quantityType: quantityType,
                    startDate: startDate,
                    deliveryDate: deliveryDate,
                    deliveryTimeline: (0, dayExtractor_1.default)(String(startDate), String(deliveryDate)),
                    state: state,
                    rate: rate,
                    productionRecordId: productionRecordId,
                },
            });
            if (!createConsigneeWiseProd) {
                return (0, notImplementedError_1.default)(res, "Something went wrong, production was not created.");
            }
            else {
                const consigneeWiseProdRemainder = await prisma_1.default.consignee_wise_production_remainder.create({
                    data: {
                        id: (0, uuid_1.v4)(),
                        consigneeWiseProdId: createConsigneeWiseProd.id,
                        remainingQtyNos: createConsigneeWiseProd.quantity,
                        remainingTimeline: createConsigneeWiseProd.deliveryTimeline,
                    },
                });
                if (!consigneeWiseProdRemainder) {
                    return (0, notImplementedError_1.default)(res, "Something went wrong, consignee wise production remainder not been created.");
                }
                return (0, createdRes_1.default)(res, "Consignee wise production record has been created successfully.");
            }
        }
    }
    catch (error) {
        return (0, internalServerError_1.default)(res, error.message ||
            "Something went wrong, please try again later or contact to support.");
    }
};
exports.default = createConsigneeWiseProdRecordCtrl;
