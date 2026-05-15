import { watch } from "node:fs";
import { resolve } from "node:path";
import { checkBridgeStatus, requestBridgeReload } from "../bridge";
import { buildCommand } from "./build";
import { deployCommand } from "./deploy";
import { log } from "../logger";
import { runBuild } from "./build";

export type DevCommandOptions = {
    projectDir?: string;
};

async function runDevCycle(projectDir: string): Promise<void> {
    log.blank();
    log.step("Running dev cycle");

    const buildSucceeded = await runBuild(projectDir, true);

    if (!buildSucceeded) {
        log.error("Dev cycle stopped because build failed.");
        return;
    }

    log.step("Deploying generated output");
    await deployCommand(projectDir);

    log.step("Reloading Minecraft");
    await requestBridgeReload();

    log.success("Dev cycle complete");
}

export async function devCommand(
    options: DevCommandOptions = {}
): Promise<void> {
    const projectDir = options.projectDir ?? process.cwd();

    await runDevCycle(projectDir);

    log.info("Watching for changes...");

    let timeout: Timer | undefined;
    let running = false;

    const scheduleDevCycle = () => {
        if (running) {
            return;
        }

        if (timeout) {
            clearTimeout(timeout);
        }

        timeout = setTimeout(async () => {
            running = true;

            log.blank();
            log.info("Change detected. Running dev cycle...");

            try {
                await runDevCycle(projectDir);
            } catch (error) {
                log.error(error instanceof Error ? error.message : String(error));
            } finally {
                running = false;
            }
        }, 250);
    };

    watch(resolve(projectDir, "scripts"), { recursive: true }, scheduleDevCycle);
    watch(resolve(projectDir, "weft.config.ts"), scheduleDevCycle);
}