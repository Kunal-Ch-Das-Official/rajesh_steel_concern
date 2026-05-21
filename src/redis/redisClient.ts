import Redis, { RedisOptions } from "ioredis";
import envConfig from "../config/envConfig";
import fs from "fs";
import path from "path";

const isTest = envConfig.NODE_ENV === "test";
const isDockerContainer = envConfig.RUNTIME_ENVIRONMENT === "docker-container";
const isProduction = envConfig.NODE_ENV === "production";

// 1️⃣ URL Resolution
const explicitUrl =
  (envConfig as any).REDIS_URL || process.env.REDIS_URL || undefined;

let REDIS_URL: string | undefined =
  explicitUrl ||
  (isTest
    ? envConfig.REDIS_URL_TEST
    : isDockerContainer
      ? envConfig.REDIS_URL_DOCKER
      : isProduction
        ? envConfig.REDIS_URL_PRODUCTION
        : envConfig.REDIS_URL_NODE);

if (!REDIS_URL) {
  throw new Error(`[redis] REDIS_URL is not set.`);
}

// 2️⃣ TLS/Certificate Logic
const opts: RedisOptions = {
  retryStrategy: (times: number) => Math.min(1000 * Math.pow(2, times), 10000),
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  lazyConnect: isTest,
};

if (REDIS_URL.startsWith("rediss://")) {
  const caPath = path.join(process.cwd(), "ca.crt");
  const hasCert = fs.existsSync(caPath);

  opts.tls = {
    ca: hasCert ? [fs.readFileSync(caPath)] : undefined,
    rejectUnauthorized: hasCert ? true : false,

    // --- ADD THIS SECTION ---
    // This stops the "IP does not match altnames" error
    checkServerIdentity: () => {
      // Returning undefined tells Node.js to ignore the hostname mismatch
      return undefined;
    },
  };

  if (!hasCert) {
    console.warn(
      "[redis] WARNING: ca.crt not found. Connecting without certificate verification.",
    );
  }
}

const client = new Redis(REDIS_URL, opts);

// --- Event Listeners ---
if (!isTest) {
  client.on("connect", () => console.log("[redis] connecting..."));
  client.on("ready", () => console.log("[redis] ready"));
  client.on("close", () => console.warn("[redis] closed"));
  client.on("reconnecting", (delay: number) =>
    console.log("[redis] reconnecting in", delay, "ms"),
  );
}

client.on("error", (err) => {
  if (!isTest) {
    console.error("[redis] error:", err?.message || err);
  }
});

export async function disconnectRedis() {
  try {
    await client.quit();
  } catch {
    client.disconnect();
  }
}

export default client;
