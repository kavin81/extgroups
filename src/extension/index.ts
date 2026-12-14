import * as vscode from "vscode";
import { registerGroupCommands } from "~/extension/commands";
import { SidebarProvider } from "~/extension/provider/sidebar";
import { ExtensionMetadataService } from "~/extension/services/extensionMetadataService";

export function activate(context: vscode.ExtensionContext): void {
    registerGroupCommands(context);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            SidebarProvider.viewType,
            new SidebarProvider(context, new ExtensionMetadataService(context)),
        ),
    );
}

export function deactivate(): void {}
