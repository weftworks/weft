import * as vscode from "vscode";
import { WeftCommandRunner } from "./WeftCommandRunner.js";
import { WeftControlPanelProvider } from "./WeftControlPanelProvider.js";

export function activate(context: vscode.ExtensionContext): void {
    const runner = new WeftCommandRunner();
    const provider = new WeftControlPanelProvider(context.extensionUri, runner);

    context.subscriptions.push(
        vscode.commands.registerCommand("weft.build", () => runner.run("build")),
        vscode.commands.registerCommand("weft.dev", () => runner.run("dev")),
        vscode.commands.registerCommand("weft.snapshotPull", () =>
            runner.run("snapshot")
        ),
        vscode.commands.registerCommand("weft.deploy", () => runner.run("deploy")),
        vscode.commands.registerCommand("weft.refresh", () => provider.refresh()),
        vscode.window.registerWebviewViewProvider("weft.controlPanel", provider)
    );
}

export function deactivate(): void { }