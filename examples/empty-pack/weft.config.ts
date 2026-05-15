import { defineConfig } from "@weftworks/cli";

export default defineConfig({
  entry: "./main.ts",
  outputDir: "./generated",
  snapshot: ".weft/snapshot.json",

  deploy: {
    minecraftRunDir: "../../minecraft/forge-1.20.1/weft-dev/run",
    worldName: "New World"
  }
});