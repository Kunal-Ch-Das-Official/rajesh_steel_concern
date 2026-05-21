import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import envConfig from "./config/envConfig";

const isTest = envConfig.NODE_ENV === "test";
const isDockerContainer = envConfig.RUNTIME_ENVIRONMENT === "docker-container";
const isProduction = envConfig.NODE_ENV === "production";

const DATABASE_URL = isTest
  ? envConfig.DATABASE_URL_TEST
  : isDockerContainer
    ? envConfig.DATABASE_URL_DOCKER
    : isProduction
      ? envConfig.DATABASE_URL_PRODUCTION
      : envConfig.DATABASE_URL_NODE;

const pool = new Pool({
  connectionString: DATABASE_URL,
});

const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({
  adapter,
  log: ["warn", "error"],
});

export default prisma;
