import { defineConfig } from "@weftworks/cli";

export default defineConfig({
    entry: "./main.ts",
    outputDir: "./generated",
    snapshot: ".weft/snapshot.json"
});