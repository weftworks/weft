import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import type { WeftConfig } from "../config";

async function loadConfig(projectDir: string): Promise<WeftConfig> {
    const configPath = resolve(projectDir, "weft.config.ts");

    if (!Bun.file(configPath).exists()) {
        throw new Error(`Could not find weft.config.ts in ${projectDir}`);
    }

    const module = await import(configPath);
    return module.default as WeftConfig;
}

export async function cleanCommand(projectDir = process.cwd()): Promise<void> {
    const config = await loadConfig(projectDir);
    const outputDir = resolve(projectDir, config.outputDir);

    if (!Bun.file(outputDir).exists()) {
        console.log(`Nothing to clean: ${outputDir}`);
        return;
    }

    await rm(outputDir, {
        recursive: true,
        force: true
    });

    console.log(`Deleted ${outputDir}`);
}