//? Project: Rajesh Steel Concern Work flow management portal 
//* Author: Kunal Chandra Das. 
//! Contact info: kunalchandradasofficial@gmail.com 
//& Date: 10-12-2025 


import envConfig from "./src/config/envConfig";
import prisma from "./src/prisma";
import { httpServer } from "./src/server";
const port = envConfig.PORT || 5000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log("✅ Connected to PostgreSQL successfully");

    httpServer.listen(port, () => {
      console.log(`🚀 Server is running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("❌ Failed to connect to PostgreSQL:", error);
    process.exit(1);
  }
}

startServer();
