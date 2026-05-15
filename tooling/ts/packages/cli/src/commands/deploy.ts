import { existsSync } from "node:fs";
import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { WeftConfig } from "../config";
import { log } from "../logger";

async function loadConfig(projectDir: string): Promise<WeftConfig> {
    const configPath = resolve(projectDir, "weft.config.ts");

    if (!existsSync(configPath)) {
        throw new Error(`Could not find weft.config.ts in ${projectDir}`);
    }

    const module = await import(`${configPath}?t=${Date.now()}`);
    return module.default as WeftConfig;
}

export async function deployCommand(projectDir = process.cwd()): Promise<void> {
    const config = await loadConfig(projectDir);

    if (!config.deploy) {
        throw new Error("Missing deploy config in weft.config.ts.");
    }

    if (!config.deploy.worldName) {
        throw new Error("Missing deploy.worldName in weft.config.ts.");
    }

    const outputDir = resolve(projectDir, config.outputDir);
    const runDir = resolve(projectDir, config.deploy.minecraftRunDir);

    const sourceManifest = resolve(outputDir, "runtime", "weft.manifest.json");
    const targetManifest = resolve(runDir, "config", "weft", "weft.manifest.json");

    if (!existsSync(sourceManifest)) {
        throw new Error(`Missing generated runtime manifest: ${sourceManifest}`);
    }

    await mkdir(dirname(targetManifest), { recursive: true });
    await cp(sourceManifest, targetManifest, { force: true });

    log.success("Runtime manifest deployed");
    log.info(targetManifest);

    const sourceDatapack = resolve(outputDir, "datapack");
    const targetDatapack = resolve(
        runDir,
        "saves",
        config.deploy.worldName,
        "datapacks",
        "weft-generated"
    );

    if (!existsSync(sourceDatapack)) {
        throw new Error(`Missing generated datapack: ${sourceDatapack}`);
    }

    if (existsSync(targetDatapack)) {
        await rm(targetDatapack, {
            recursive: true,
            force: true
        });

        log.info(`Removed old datapack at ${targetDatapack}`);
    }

    await cp(sourceDatapack, targetDatapack, {
        recursive: true,
        force: true
    });

    log.success("Datapack deployed");
    log.info(targetDatapack);

    const sourceResourcepack = resolve(outputDir, "resourcepack");
    const targetResourcepack = resolve(
        runDir,
        "resourcepacks",
        "weft-generated"
    );

    if (existsSync(sourceResourcepack)) {
        if (existsSync(targetResourcepack)) {
            await rm(targetResourcepack, {
                recursive: true,
                force: true
            });
        }

        await cp(sourceResourcepack, targetResourcepack, {
            recursive: true,
            force: true
        });

        log.success("Resourcepack deployed");
        log.info(targetResourcepack);
    }
}