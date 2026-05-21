"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("vitest/config");
exports.default = (0, config_1.defineConfig)({
    test: {
        // bail: 1, // 👈 stop the whole run after the first failed test
        sequence: { concurrent: false }, // ensure sequential execution
        setupFiles: ["./tests/setup.ts"], // your DB setup helpers
        exclude: ["dist/**", "node_modules/**"],
    },
});
