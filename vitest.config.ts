import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // bail: 1, // 👈 stop the whole run after the first failed test
    sequence: { concurrent: false }, // ensure sequential execution
    setupFiles: ["./tests/setup.ts"], // your DB setup helpers
    exclude: ["dist/**", "node_modules/**"],
  },
});
