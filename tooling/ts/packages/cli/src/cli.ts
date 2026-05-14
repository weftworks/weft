import { buildCommand } from "./commands/build";
import { cleanCommand } from "./commands/clean";
import { initCommand } from "./commands/init";

export async function runCli(args: string[]): Promise<void> {
    const command = args[0] ?? "build";
    const flags = args.slice(1);

    if (command === "init") {
        await initCommand();
        return;
    }

    if (command === "build") {
        await buildCommand({
            watch: flags.includes("--watch") || flags.includes("-w")
        });
        return;
    }

    if (command === "clean") {
        await cleanCommand();
        return;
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
  weft init            Initialize a new Weft project
  weft build           Build the current Weft project
  weft build --watch   Rebuild when files change
  weft clean           Delete generated output
  weft help            Show this help message
`);
}