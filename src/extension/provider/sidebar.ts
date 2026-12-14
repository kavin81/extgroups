import * as vscode from "vscode";
import { statusHtml } from "./statusHtml";
import { attachTrpc } from "@microsoft/vscode-ext-webview/host";
import { appRouter, trpc, type AppRouter, type RouterContext } from "../rpc";
import type { ExtensionMetadataService } from "../services/extensionMetadataService";
import { ExtensionGroupService } from "../services/extensionGroupService";

export class SidebarProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = "extgroups.sidebar";

    private view?: vscode.WebviewView;

    constructor(
        private readonly context: vscode.ExtensionContext,
        private readonly extensionMetadataService: ExtensionMetadataService,
    ) {}

    public async resolveWebviewView(
        webviewView: vscode.WebviewView,
    ): Promise<void> {
        this.view = webviewView;

        const webviewRoot = vscode.Uri.joinPath(
            this.context.extensionUri,
            "dist",
            "webview",
        );

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [webviewRoot],
        };

        webviewView.webview.html = statusHtml("Loading ExtGroups…");

        const transport = attachTrpc<AppRouter, RouterContext>(
            webviewView as unknown as vscode.WebviewPanel,
            {
                extensionMetadataService: this.extensionMetadataService,
                webview: webviewView.webview,
                extensionGroupService: new ExtensionGroupService(this.context),
            },
            appRouter,
            trpc.createCallerFactory,
        );
        webviewView.onDidDispose(() => transport.disposable.dispose());

        try {
            webviewView.webview.html = await this.getHtml(
                webviewView.webview,
                webviewRoot,
            );
        } catch (err) {
            webviewView.webview.html = statusHtml(
                `Failed to load sidebar: ${String(err)}`,
            );
            return;
        }
    }

    private async getHtml(
        webview: vscode.Webview,
        webviewRoot: vscode.Uri,
    ): Promise<string> {
        const indexUri = vscode.Uri.joinPath(webviewRoot, "index.html");
        const bytes = await vscode.workspace.fs.readFile(indexUri);
        const html = new TextDecoder("utf-8").decode(bytes);
        const assetsUri = webview.asWebviewUri(
            vscode.Uri.joinPath(webviewRoot, "assets"),
        );

        return html
            .replaceAll("${webview.cspSource}", webview.cspSource)
            .replaceAll("./assets/", `${assetsUri.toString()}/`);
    }
}
