"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const envConfig_1 = __importDefault(require("./config/envConfig"));
const isTest = envConfig_1.default.NODE_ENV === "test";
const isDockerContainer = envConfig_1.default.RUNTIME_ENVIRONMENT === "docker-container";
const isProduction = envConfig_1.default.NODE_ENV === "production";
const DATABASE_URL = isTest
    ? envConfig_1.default.DATABASE_URL_TEST
    : isDockerContainer
        ? envConfig_1.default.DATABASE_URL_DOCKER
        : isProduction
            ? envConfig_1.default.DATABASE_URL_PRODUCTION
            : envConfig_1.default.DATABASE_URL_NODE;
const pool = new pg_1.Pool({
    connectionString: DATABASE_URL,
});
const adapter = new adapter_pg_1.PrismaPg(pool);
exports.prisma = new client_1.PrismaClient({
    adapter,
    log: ["warn", "error"],
});
exports.default = exports.prisma;
