import { compile, createVirtualSnapshot } from "@weftworks/compiler";
import type { DefinedPack } from "@weftworks/core";
import { existsSync, watch } from "node:fs";
import { resolve } from "node:path";
import type { WeftConfig } from "../config";
import { loadSnapshot } from "../loadSnapshot";
import { snapshotPullCommand } from "./snapshot";
import { log } from "../logger";
import { writeProjectApi } from "../projectApi";

export type BuildCommandOptions = {
    projectDir?: string;
    watch?: boolean;
    pullSnapshot?: boolean;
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

export async function runBuild(projectDir: string, pullSnapshot: boolean): Promise<boolean> {
    if (pullSnapshot) {
        log.step("Pulling live snapshot");
        await snapshotPullCommand({ projectDir });
    }

    log.step("Building project");

    const config = await loadConfig(projectDir);

    const entryPath = resolve(projectDir, config.entry);
    const outputDir = resolve(projectDir, config.outputDir);

    const snapshot = await loadSnapshot(projectDir, config.snapshot);
    const pack = await loadPack(entryPath);

    const effectiveSnapshot = snapshot
        ? createVirtualSnapshot(snapshot, pack.operations)
        : undefined;

    await writeProjectApi(projectDir, effectiveSnapshot);

    const result = await compile({
        operations: pack.operations,
        snapshot,
        outputDir
    });

    for (const diagnostic of result.diagnostics) {
        if (diagnostic.severity === "error") {
            log.error(diagnostic.message);
        } else {
            log.warning(diagnostic.message);
        }
    }

    if (!result.success) {
        log.error("Build failed. No files were emitted.");
        return false;
    }

    log.success(`Build complete. Emitted ${result.emittedFiles.length} file(s).`);
    return true;
}

export async function buildCommand(options: BuildCommandOptions = {}): Promise<void> {
    const projectDir = options.projectDir ?? process.cwd();

    const success = await runBuild(projectDir, options.pullSnapshot ?? false);

    if (!success) {
        process.exitCode = 1;
    }

    if (!options.watch) {
        return;
    }

    log.info("Watching for changes...");

    let timeout: Timer | undefined;

    const scheduleBuild = () => {
        if (timeout) {
            clearTimeout(timeout);
        }

        timeout = setTimeout(async () => {
            log.blank();
            log.info("Change detected. Rebuilding...");

            try {
                const success = await runBuild(projectDir, options.pullSnapshot ?? false);
                if (!success) {
                    process.exitCode = 1;
                }
            } catch (error) {
                log.error(error instanceof Error ? error.message : String(error));
                process.exitCode = 1;
            }
        }, 150);
    };

    watch(resolve(projectDir, "scripts"), { recursive: true }, scheduleBuild);
    watch(resolve(projectDir, "weft.config.ts"), scheduleBuild);
}