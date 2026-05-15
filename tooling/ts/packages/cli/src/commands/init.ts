import { writeFile } from "node:fs/promises";
import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { writeProjectApi } from "../projectApi";

const defaultSnapshot = {
    formatVersion: 1,
    minecraftVersion: "1.20.1",
    loader: "forge",
    items: {},
    blocks: {},
    recipes: {},
    tags: {
        items: {},
        blocks: {}
    }
};

async function writeIfMissing(path: string, content: string): Promise<void> {
    if (await Bun.file(path).exists()) {
        console.log(`Skipped existing ${path}`);
        return;
    }

    await mkdir(join(path, ".."), { recursive: true });
    await Bun.write(path, content);
    console.log(`Created ${path}`);
}

export async function initCommand(projectDir = process.cwd()): Promise<void> {
    const root = resolve(projectDir);

    await upsertPackageJson(join(root, "package.json"));

    await writeIfMissing(
        join(root, "weft.config.ts"),
        `import { defineConfig } from "@weftworks/cli";

export default defineConfig({
  entry: "./main.ts",
  outputDir: "./generated",
  snapshot: "./.weft/snapshot.json"
});
`
    );

    await writeIfMissing(
        join(root, "main.ts"),
        `import { definePack } from "@weftworks/core";

export default definePack((pack) => {
  // Start weaving.
});
`
    );

    await writeIfMissing(
        join(root, ".weft", "snapshot.json"),
        `${JSON.stringify(defaultSnapshot, null, 2)}
`
    );

    await writeProjectApi(root);
}

async function upsertPackageJson(path: string): Promise<void> {
    const existing = await Bun.file(path).exists()
        ? JSON.parse(await Bun.file(path).text())
        : {};

    const updated = {
        ...existing,
        private: true,
        type: existing.type ?? "module",
        scripts: {
            ...existing.scripts,
            build: existing.scripts?.build ?? "weft build",
            dev: existing.scripts?.dev ?? "weft build --watch",
            clean: existing.scripts?.clean ?? "weft clean"
        },
        dependencies: {
            ...existing.dependencies,
            "@weftworks/core": existing.dependencies?.["@weftworks/core"] ?? "latest",
            "@weftworks/cli": existing.dependencies?.["@weftworks/cli"] ?? "latest"
        }
    };

    await Bun.write(path, `${JSON.stringify(updated, null, 2)}\n`);
    console.log(`Updated ${path}`);
}