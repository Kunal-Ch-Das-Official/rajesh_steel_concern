"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/health.ts
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const redisClient_1 = __importDefault(require("../redis/redisClient"));
const healthCheck = (0, express_1.Router)();
healthCheck.get("/health", async (_req, res) => {
    try {
        // Check Postgres (simple query or SELECT 1)
        await prisma_1.default.$queryRaw `SELECT 1`;
        // Check Redis (PING)
        await redisClient_1.default.ping();
        res.status(200).json({
            status: "ok",
            services: {
                database: "up",
                redis: "up",
            },
        });
    }
    catch (err) {
        res.status(503).json({
            status: "error",
            error: err.message,
        });
    }
});
exports.default = healthCheck;
