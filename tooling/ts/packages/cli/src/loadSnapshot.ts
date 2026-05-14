import type { Snapshot } from "@weftworks/schema";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export async function loadSnapshot(projectDir: string, snapshotPath?: string): Promise<Snapshot | undefined> {
    if (!snapshotPath) {
        return undefined;
    }

    const fullPath = resolve(projectDir, snapshotPath);
    const raw = await Bun.file(fullPath).text();

    return JSON.parse(raw) as Snapshot;
}