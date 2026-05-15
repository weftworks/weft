#!/usr/bin/env bun

import { existsSync, readdirSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { basename, resolve } from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

type Options = {
    targetDir: string;
    local: boolean;
    skipInstall: boolean;
};

const DEFAULT_SNAPSHOT = {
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

async function main(): Promise<void> {
    const options = parseArgs(process.argv.slice(2));
    const projectDir = resolve(process.cwd(), options.targetDir);
    const projectName = sanitizePackageName(basename(projectDir));

    if (existsSync(projectDir) && !isLikelyEmpty(projectDir)) {
        throw new Error(`Target directory is not empty: ${projectDir}`);
    }

    const rl = readline.createInterface({ input, output });

    const minecraftRunDir = await rl.question(
        "Minecraft run folder path for deploys (optional, press Enter to skip): "
    );

    const worldName = minecraftRunDir
        ? await rl.question("World name for datapack deploys (optional): ")
        : "";

    rl.close();

    await mkdir(projectDir, { recursive: true });

    await writeProjectFile(
        projectDir,
        "package.json",
        JSON.stringify(
            createPackageJson(projectName, options.local),
            null,
            2
        ) + "\n"
    );

    await writeProjectFile(
        projectDir,
        "tsconfig.json",
        JSON.stringify(createTsConfig(), null, 2) + "\n"
    );

    await writeProjectFile(projectDir, "weft.config.ts", createWeftConfig({
        minecraftRunDir: minecraftRunDir.trim(),
        worldName: worldName.trim()
    }));

    await writeProjectFile(projectDir, "scripts/main.ts", createMainScript());

    await writeProjectFile(
        projectDir,
        ".weft/snapshot.json",
        JSON.stringify(DEFAULT_SNAPSHOT, null, 2) + "\n"
    );

    await writeProjectFile(projectDir, ".weft/registry.d.ts", createRegistryTypes());

    await writeProjectFile(projectDir, ".weft/api.ts", createProjectApi());

    await writeProjectFile(projectDir, ".gitignore", createGitignore());

    if (!options.skipInstall) {
        console.log("");
        console.log("Installing dependencies...");

        const result = spawnSync("bun", ["install"], {
            cwd: projectDir,
            stdio: "inherit",
            shell: true
        });

        if (result.status !== 0) {
            console.log("");
            console.log("bun install failed. You can run it manually later.");
        }
    }

    console.log("");
    console.log("Weft project created.");
    console.log("");
    console.log(`cd ${options.targetDir}`);
    console.log("bun run snapshot  # if Minecraft bridge is running");
    console.log("bun run dev");
}

function parseArgs(args: string[]): Options {
    const targetArg = args.find((arg) => !arg.startsWith("-")) ?? ".";
    const local = args.includes("--local");
    const skipInstall = args.includes("--skip-install");

    return {
        targetDir: targetArg,
        local,
        skipInstall
    };
}

function isLikelyEmpty(path: string): boolean {
    try {
        const ignored = new Set([
            "node_modules",
            "package.json",
            "bun.lock",
            "bun.lockb"
        ]);

        const entries = readdirSync(path).filter(
            (entry) => !ignored.has(entry)
        );

        return entries.length === 0;
    } catch {
        return true;
    }
}

function sanitizePackageName(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "weft-project";
}

function createPackageJson(projectName: string, local: boolean): object {
    const version = local ? "link:" : "^0.0.1";

    return {
        name: projectName,
        private: true,
        type: "module",
        scripts: {
            build: "weft build",
            "build:pull": "weft build --pull",
            snapshot: "weft snapshot pull",
            deploy: "weft deploy",
            dev: "weft dev",
            clean: "weft clean"
        },
        dependencies: {
            "@weftworks/core": local ? "link:@weftworks/core" : version,
            "@weftworks/cli": local ? "link:@weftworks/cli" : version,
            "@weftworks/schema": local ? "link:@weftworks/schema" : version
        },
        devDependencies: {
            typescript: "^5.9.3"
        }
    };
}

function createTsConfig(): object {
    return {
        compilerOptions: {
            target: "ES2022",
            module: "ESNext",
            moduleResolution: "Bundler",
            strict: true,
            baseUrl: "."
        },
        include: [
            "scripts/**/*.ts",
            ".weft/**/*.ts",
            ".weft/**/*.d.ts",
            "weft.config.ts"
        ]
    };
}

function createWeftConfig(options: {
    minecraftRunDir: string;
    worldName: string;
}): string {
    const deployBlock = options.minecraftRunDir
        ? `,

  deploy: {
    minecraftRunDir: ${JSON.stringify(options.minecraftRunDir)},
    worldName: ${JSON.stringify(options.worldName || "New World")}
  }`
        : "";

    return `import { defineConfig } from "@weftworks/cli";

export default defineConfig({
  entry: "./scripts/main.ts",
  outputDir: "./generated",
  snapshot: "./.weft/snapshot.json"${deployBlock}
});
`;
}

function createMainScript(): string {
    return `import { definePack, item } from "../.weft/api";

export default definePack((pack) => {
  pack.items.create("example:long_stick")
    .displayName("Long Stick")
    .maxStackSize(64);

  pack.recipes.shaped("example:long_stick")
    .pattern("S")
    .pattern("S")
    .key("S", item("minecraft:stick"))
    .result(item("example:long_stick"));
});
`;
}

function createRegistryTypes(): string {
    return `// Generated by Weft. Do not edit manually.

export type ItemId = \`\${string}:\${string}\`;

export type ItemTagId = \`\${string}:\${string}\`;

export type BlockId = \`\${string}:\${string}\`;

export type BlockTagId = \`\${string}:\${string}\`;

export type RecipeId = \`\${string}:\${string}\`;
`;
}

function createProjectApi(): string {
    return `// Generated by Weft. Do not edit manually.

import {
  definePack,
  item as baseItem,
  tag as baseTag
} from "@weftworks/core";

import type {
  ItemId,
  ItemTagId
} from "./registry";

export { definePack };

export function item(id: ItemId, count = 1) {
  return baseItem(id, count);
}

export function tag(id: ItemTagId) {
  return baseTag(id);
}
`;
}

function createGitignore(): string {
    return `node_modules/
generated/
bun.lockb
`;
}

async function writeProjectFile(
    root: string,
    relativePath: string,
    content: string
): Promise<void> {
    const fullPath = resolve(root, relativePath);
    await mkdir(resolve(fullPath, ".."), { recursive: true });
    await writeFile(fullPath, content, "utf8");
    console.log(`Created ${relativePath}`);
}

await main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
});