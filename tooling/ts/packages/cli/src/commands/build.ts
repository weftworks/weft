import { compile } from "@weftworks/compiler";
import type { DefinedPack } from "@weftworks/core";
import { existsSync, watch } from "node:fs";
import { resolve } from "node:path";
import type { WeftConfig } from "../config";
import { loadSnapshot } from "../loadSnapshot";

export type BuildCommandOptions = {
    projectDir?: string;
    watch?: boolean;
};

async function loadConfig(projectDir: string): Promise<WeftConfig> {
    const configPath = resolve(projectDir, "weft.config.ts");

    if (!existsSync(configPath)) {
        throw new Error(`Could not find weft.config.ts in ${projectDir}`);
    }

    const module = await import(`${configPath}?t=${Date.now()}`);
    return module.default as WeftConfig;
}

async function loadPack(entryPath: string): Promise<DefinedPack> {
    const module = await import(`${entryPath}?t=${Date.now()}`);

    if (!module.default) {
        throw new Error(`Pack entry must default export definePack(...).`);
    }

    return module.default as DefinedPack;
}

async function runBuild(projectDir: string): Promise<void> {
    const config = await loadConfig(projectDir);

    const entryPath = resolve(projectDir, config.entry);
    const outputDir = resolve(projectDir, config.outputDir);
    const snapshot = await loadSnapshot(projectDir, config.snapshot);

    const pack = await loadPack(entryPath);

    const result = await compile({
        operations: pack.operations,
        snapshot,
        outputDir
    });

    for (const diagnostic of result.diagnostics) {
        console.log(`[${diagnostic.severity}] ${diagnostic.message}`);
    }

    for (const file of result.emittedFiles) {
        console.log(`Emitted ${file}`);
    }

    if (result.emittedFiles.length === 0) {
        console.log("No files emitted.");
    }
}

export async function buildCommand(
    options: BuildCommandOptions = {}
): Promise<void> {
    const projectDir = options.projectDir ?? process.cwd();

    await runBuild(projectDir);

    if (!options.watch) {
        return;
    }

    console.log("Watching for changes...");

    let timeout: Timer | undefined;

    const scheduleBuild = () => {
        if (timeout) {
            clearTimeout(timeout);
        }

        timeout = setTimeout(async () => {
            console.log("");
            console.log("Change detected. Rebuilding...");

            try {
                await runBuild(projectDir);
            } catch (error) {
                console.error(error instanceof Error ? error.message : error);
            }
        }, 150);
    };

    watch(resolve(projectDir, "scripts"), { recursive: true }, scheduleBuild);
    watch(resolve(projectDir, "weft.config.ts"), scheduleBuild);

    if (await configSnapshotPathExists(projectDir)) {
        watch(resolve(projectDir, ".weft"), { recursive: true }, scheduleBuild);
    }
}

async function configSnapshotPathExists(projectDir: string): Promise<boolean> {
    return await Bun.file(resolve(projectDir, ".weft")).exists();
}