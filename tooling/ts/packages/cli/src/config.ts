import type { Snapshot } from "@weftworks/schema";

export type WeftConfig = {
    entry: string;
    outputDir: string;
    snapshot?: string;
};

export function defineConfig(config: WeftConfig): WeftConfig {
    return config;
}