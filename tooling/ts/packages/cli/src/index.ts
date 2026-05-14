#!/usr/bin/env bun

export { defineConfig } from "./config";

import { runCli } from "./cli";

try {
    await runCli(process.argv.slice(2));
} catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
}