// src/routes/health.ts
import { Router } from "express";
import prisma from "../prisma";
import redis from "../redis/redisClient";

const healthCheck = Router();

healthCheck.get("/health", async (_req, res) => {
  try {
    // Check Postgres (simple query or SELECT 1)
    await prisma.$queryRaw`SELECT 1`;

    // Check Redis (PING)
    await redis.ping();

    res.status(200).json({
      status: "ok",
      services: {
        database: "up",
        redis: "up",
      },
    });
  } catch (err) {
    res.status(503).json({
      status: "error",
      error: (err as Error).message,
    });
  }
});

export default healthCheck;
