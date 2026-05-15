import type { Operation, Snapshot } from "@weftworks/schema";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { emitDatapackFiles } from "./emit/datapack";
import { emitRuntimeManifest } from "./emit/runtimeManifest";
import { generateTypes } from "./generate/types";
import { validateOperations, type Diagnostic } from "./validate";
import { createVirtualSnapshot } from "./virtualSnapshot";
import { emitResourcepackFiles } from "./emit/resourcepack";

export type CompileOptions = {
    operations: Operation[];
    snapshot?: Snapshot;
    outputDir: string;
    failOnWarnings?: boolean;
    generateTypes?: boolean;
};

export type CompileResult = {
    success: boolean;
    emittedFiles: string[];
    diagnostics: Diagnostic[];
};

async function writeJsonFile(path: string, content: unknown): Promise<void> {
    await mkdir(dirname(path), { recursive: true });
    await Bun.write(path, JSON.stringify(content, null, 2));
}

async function writeTextFile(path: string, content: string): Promise<void> {
    await mkdir(dirname(path), { recursive: true });
    await Bun.write(path, content);
}

export async function compile(options: CompileOptions): Promise<CompileResult> {
    const diagnostics: Diagnostic[] = [];

    const effectiveSnapshot = options.snapshot
        ? createVirtualSnapshot(options.snapshot, options.operations)
        : undefined;

    if (effectiveSnapshot) {
        const validation = validateOperations(options.operations, effectiveSnapshot);
        diagnostics.push(...validation.diagnostics);

        const shouldFail =
            validation.hasErrors ||
            (options.failOnWarnings &&
                diagnostics.some((diagnostic) => diagnostic.severity === "warning"));

        if (shouldFail) {
            return {
                success: false,
                emittedFiles: [],
                diagnostics
            };
        }
    }

    const emittedFiles: string[] = [];

    const datapackFiles = emitDatapackFiles(options.operations);

    for (const file of datapackFiles) {
        const fullPath = join(options.outputDir, "datapack", file.path);
        await writeJsonFile(fullPath, file.content);
        emittedFiles.push(fullPath);
    }

    const resourcepackFiles = emitResourcepackFiles(options.operations);

    for (const file of resourcepackFiles) {
        const fullPath = join(options.outputDir, "resourcepack", file.path);
        await writeJsonFile(fullPath, file.content);
        emittedFiles.push(fullPath);
    }

    const runtimeManifest = emitRuntimeManifest(options.operations);
    const runtimeManifestPath = join(
        options.outputDir,
        "runtime",
        "weft.manifest.json"
    );

    await writeJsonFile(runtimeManifestPath, runtimeManifest);
    emittedFiles.push(runtimeManifestPath);

    if (options.generateTypes !== false && effectiveSnapshot) {
        const generatedTypeFiles = generateTypes(effectiveSnapshot);

        for (const file of generatedTypeFiles) {
            const fullPath = join(options.outputDir, file.path);
            await writeTextFile(fullPath, file.content);
            emittedFiles.push(fullPath);
        }
    }

    return {
        success: true,
        emittedFiles,
        diagnostics
    };
}