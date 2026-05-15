import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { checkBridgeStatus, DEFAULT_BRIDGE_URL } from "../bridge";
import { log } from "../logger";

export type SnapshotCommandOptions = {
    projectDir?: string;
    bridgeUrl?: string;
};

export async function snapshotPullCommand(
    options: SnapshotCommandOptions = {}
): Promise<void> {
    const projectDir = options.projectDir ?? process.cwd();
    const bridgeUrl = options.bridgeUrl ?? DEFAULT_BRIDGE_URL;

    await checkBridgeStatus(bridgeUrl);

    const response = await fetch(`${bridgeUrl}/snapshot`);

    if (!response.ok) {
        const body = await response.text();

        throw new Error(
            `Failed to pull snapshot from ${bridgeUrl}. HTTP ${response.status}: ${body}`
        );
    }

    const snapshot = await response.json();

    const outputPath = resolve(projectDir, ".weft", "snapshot.json");

    await mkdir(dirname(outputPath), { recursive: true });
    await Bun.write(outputPath, JSON.stringify(snapshot, null, 2));

    log.success("Snapshot pulled");
    log.info(outputPath);
}