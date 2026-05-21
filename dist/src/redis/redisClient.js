"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.disconnectRedis = disconnectRedis;
const ioredis_1 = __importDefault(require("ioredis"));
const envConfig_1 = __importDefault(require("../config/envConfig"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const isTest = envConfig_1.default.NODE_ENV === "test";
const isDockerContainer = envConfig_1.default.RUNTIME_ENVIRONMENT === "docker-container";
const isProduction = envConfig_1.default.NODE_ENV === "production";
// 1️⃣ URL Resolution
const explicitUrl = envConfig_1.default.REDIS_URL || process.env.REDIS_URL || undefined;
let REDIS_URL = explicitUrl ||
    (isTest
        ? envConfig_1.default.REDIS_URL_TEST
        : isDockerContainer
            ? envConfig_1.default.REDIS_URL_DOCKER
            : isProduction
                ? envConfig_1.default.REDIS_URL_PRODUCTION
                : envConfig_1.default.REDIS_URL_NODE);
if (!REDIS_URL) {
    throw new Error(`[redis] REDIS_URL is not set.`);
}
// 2️⃣ TLS/Certificate Logic
const opts = {
    retryStrategy: (times) => Math.min(1000 * Math.pow(2, times), 10000),
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    lazyConnect: isTest,
};
if (REDIS_URL.startsWith("rediss://")) {
    const caPath = path_1.default.join(process.cwd(), "ca.crt");
    const hasCert = fs_1.default.existsSync(caPath);
    opts.tls = {
        ca: hasCert ? [fs_1.default.readFileSync(caPath)] : undefined,
        rejectUnauthorized: hasCert ? true : false,
        // --- ADD THIS SECTION ---
        // This stops the "IP does not match altnames" error
        checkServerIdentity: () => {
            // Returning undefined tells Node.js to ignore the hostname mismatch
            return undefined;
        },
    };
    if (!hasCert) {
        console.warn("[redis] WARNING: ca.crt not found. Connecting without certificate verification.");
    }
}
const client = new ioredis_1.default(REDIS_URL, opts);
// --- Event Listeners ---
if (!isTest) {
    client.on("connect", () => console.log("[redis] connecting..."));
    client.on("ready", () => console.log("[redis] ready"));
    client.on("close", () => console.warn("[redis] closed"));
    client.on("reconnecting", (delay) => console.log("[redis] reconnecting in", delay, "ms"));
}
client.on("error", (err) => {
    if (!isTest) {
        console.error("[redis] error:", (err === null || err === void 0 ? void 0 : err.message) || err);
    }
});
async function disconnectRedis() {
    try {
        await client.quit();
    }
    catch {
        client.disconnect();
    }
}
exports.default = client;
