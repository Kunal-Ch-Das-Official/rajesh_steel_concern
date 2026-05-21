"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cloudinaryConfig_1 = __importDefault(require("../../config/cloudinaryConfig"));
const cloudDestroyerMany = async (requiredPublicIds) => {
    const resourceTypes = ["image", "video", "raw"]; // Add other resource types if needed
    for (const resourceType of resourceTypes) {
        try {
            await cloudinaryConfig_1.default.api
                .delete_resources(requiredPublicIds, {
                type: "upload",
                resource_type: resourceType, // Dynamically setting the resource type
            })
                .then(() => {
                console.log({
                    message: `Requested files of type '${resourceType}' have been removed from Cloudinary!`,
                    result: requiredPublicIds,
                });
            });
        }
        catch (error) {
            console.error({
                issue: error.message,
                details: `Unable to destroy requested resources of type '${resourceType}'!`,
                issueOrigin: "custom single destroyer.",
            });
        }
    }
};
exports.default = cloudDestroyerMany;
