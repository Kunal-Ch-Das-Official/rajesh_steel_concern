"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const config_1 = require("prisma/config");
const isTest = process.env.NODE_ENV === "test";
const isDockerContainer = process.env.RUNTIME_ENVIRONMENT === "docker-container";
const isProduction = process.env.NODE_ENV === "production";
const DATABASE_URL = isTest
    ? process.env.DATABASE_URL_TEST
    : isDockerContainer
        ? process.env.DATABASE_URL_DOCKER
        : isProduction
            ? process.env.DATABASE_URL_PRODUCTION
            : process.env.DATABASE_URL_NODE;
const config = (0, config_1.defineConfig)({
    schema: "prisma/schema.prisma",
    migrations: { path: "prisma/migrations" },
    datasource: { url: DATABASE_URL !== null && DATABASE_URL !== void 0 ? DATABASE_URL : "" },
});
module.exports = config;
