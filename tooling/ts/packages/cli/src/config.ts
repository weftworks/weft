export type WeftConfig = {
    entry: string;
    outputDir: string;
    snapshot?: string;

    deploy?: {
        minecraftRunDir: string;
        worldName?: string;
    };
};

export function defineConfig(config: WeftConfig): WeftConfig {
    return config;
}