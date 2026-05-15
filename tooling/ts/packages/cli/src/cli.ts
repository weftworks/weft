import { buildCommand } from "./commands/build";
import { cleanCommand } from "./commands/clean";
import { deployCommand } from "./commands/deploy";
import { devCommand } from "./commands/dev";
import { initCommand } from "./commands/init";
import { snapshotPullCommand } from "./commands/snapshot";

export async function runCli(args: string[]): Promise<void> {
    const command = args[0] ?? "build";
    const subCommand = args[1];
    const flags = args.slice(1);

    if (command === "init") {
        await initCommand();
        return;
    }

    if (command === "build") {
        await buildCommand({
            watch: flags.includes("--watch") || flags.includes("-w"),
            pullSnapshot: flags.includes("--pull")
        });
        return;
    }

    if (command === "dev") {
        await devCommand();
        return;
    }

    if (command === "deploy") {
        await deployCommand();
        return;
    }

    if (command === "clean") {
        await cleanCommand();
        return;
    }

    if (command === "snapshot") {
        if (!subCommand || subCommand === "pull") {
            await snapshotPullCommand();
            return;
        }

        throw new Error(`Unknown snapshot command: ${subCommand}`);
    }

    if (command === "help" || command === "--help" || command === "-h") {
        printHelp();
        return;
    }

    throw new Error(`Unknown command: ${command}`);
}

function printHelp(): void {
    console.log(`Weft

Usage:
  weft init             Create a new Weft project
  weft build            Build the current Weft project
  weft build --pull     Pull snapshot, then build
  weft dev              Pull, build, deploy, and watch
  weft deploy           Copy generated output into a Minecraft run folder
  weft snapshot pull    Pull snapshot from running Weft dev bridge
  weft clean            Delete generated output
  weft help             Show this help message
`);
}