"use strict";
//? Project: Rajesh Steel Concern Work flow management portal 
//* Author: Kunal Chandra Das. 
//! Contact info: kunalchandradasofficial@gmail.com 
//& Date: 10-12-2025 
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const envConfig_1 = __importDefault(require("./src/config/envConfig"));
const prisma_1 = __importDefault(require("./src/prisma"));
const server_1 = require("./src/server");
const port = envConfig_1.default.PORT || 5000;
async function startServer() {
    try {
        await prisma_1.default.$connect();
        console.log("✅ Connected to PostgreSQL successfully");
        server_1.httpServer.listen(port, () => {
            console.log(`🚀 Server is running at http://localhost:${port}`);
        });
    }
    catch (error) {
        console.error("❌ Failed to connect to PostgreSQL:", error);
        process.exit(1);
    }
}
startServer();
