import * as fs from "node:fs";
import * as path from "node:path";
import * as vscode from "vscode";
import { getControlPanelHtml } from "./panel/getControlPanel.js";
import type { WeftCommandRunner } from "./WeftCommandRunner.js";
import { BridgeClient } from "./services/BridgeClient.js";

type WeftPanelState = {
    workspacePath?: string;
    hasConfig: boolean;
    bridgeOnline: boolean;
    bridgeStatus: string;
    snapshotStats?: {
        items: number;
        blocks: number;
        recipes: number;
        itemTags: number;
        blockTags: number;
    };
};

export class WeftControlPanelProvider implements vscode.WebviewViewProvider {
    private readonly extensionUri: vscode.Uri;
    private readonly runner: WeftCommandRunner;
    private webviewView: vscode.WebviewView | undefined;
    private readonly bridgeClient = new BridgeClient();

    constructor(extensionUri: vscode.Uri, runner: WeftCommandRunner) {
        this.extensionUri = extensionUri;
        this.runner = runner;
    }

    resolveWebviewView(webviewView: vscode.WebviewView): void {
        this.webviewView = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.extensionUri]
        };

        webviewView.webview.html = getControlPanelHtml();

        webviewView.webview.onDidReceiveMessage(async (message) => {
            if (message.command === "build") {
                this.runner.run("build");
            }

            if (message.command === "dev") {
                this.runner.run("dev");
            }

            if (message.command === "snapshot") {
                this.runner.run("snapshot");
            }

            if (message.command === "deploy") {
                this.runner.run("deploy");
            }

            if (message.command === "refresh") {
                await this.refresh();
            }

            if (message.command === "copy") {
                await vscode.env.clipboard.writeText(message.value);
                vscode.window.showInformationMessage(`Copied ${message.value}`);
            }
        });

        void this.refresh();
    }

    async refresh(): Promise<void> {
        const state = await getPanelState();
        const snapshot = await this.bridgeClient.getSnapshot();

        this.webviewView?.webview.postMessage({
            command: "state",
            state
        });

        this.webviewView?.webview.postMessage({
            command: "snapshot",
            snapshot
        });
    }
}

async function getPanelState(): Promise<WeftPanelState> {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    const workspacePath = workspaceFolder?.uri.fsPath;

    const hasConfig = workspacePath
        ? fs.existsSync(path.join(workspacePath, "weft.config.ts"))
        : false;

    const bridge = await checkBridge();

    const snapshotStats = bridge.online ? await getSnapshotStats() : undefined;

    return {
        workspacePath,
        hasConfig,
        bridgeOnline: bridge.online,
        bridgeStatus: bridge.message,
        snapshotStats
    };
}

async function getSnapshotStats(): Promise<WeftPanelState["snapshotStats"]> {
    try {
        const response = await fetch("http://127.0.0.1:47831/snapshot");

        if (!response.ok) {
            return undefined;
        }

        const snapshot = await response.json();

        return {
            items: Object.keys(snapshot.items ?? {}).length,
            blocks: Object.keys(snapshot.blocks ?? {}).length,
            recipes: Object.keys(snapshot.recipes ?? {}).length,
            itemTags: Object.keys(snapshot.tags?.items ?? {}).length,
            blockTags: Object.keys(snapshot.tags?.blocks ?? {}).length
        };
    } catch {
        return undefined;
    }
}

async function checkBridge(): Promise<{ online: boolean; message: string }> {
    try {
        const response = await fetch("http://127.0.0.1:47831/status");

        if (!response.ok) {
            return {
                online: false,
                message: `Bridge responded with HTTP ${response.status}.`
            };
        }

        return {
            online: true,
            message: "Minecraft bridge is connected."
        };
    } catch {
        return {
            online: false,
            message: "Minecraft bridge is offline."
        };
    }
}