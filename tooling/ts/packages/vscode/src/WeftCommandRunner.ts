import * as vscode from "vscode";

export type WeftCommand = "build" | "dev" | "snapshot" | "deploy";

export class WeftCommandRunner {
    private terminal: vscode.Terminal | undefined;

    run(command: WeftCommand): void {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];

        if (!workspaceFolder) {
            vscode.window.showErrorMessage("Open a Weft project folder first.");
            return;
        }

        const terminal = this.getOrCreateTerminal();

        terminal.show();
        terminal.sendText(`cd "${workspaceFolder.uri.fsPath}"`);

        if (command === "build") {
            terminal.sendText("bun run build");
            return;
        }

        if (command === "dev") {
            terminal.sendText("bun run dev");
            return;
        }

        if (command === "snapshot") {
            terminal.sendText("bun run snapshot");
            return;
        }

        if (command === "deploy") {
            terminal.sendText("bun run deploy");
            return;
        }
    }

    private getOrCreateTerminal(): vscode.Terminal {
        if (!this.terminal) {
            this.terminal = vscode.window.createTerminal("Weft");
        }

        return this.terminal;
    }
}