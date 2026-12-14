import {
    initWebviewTrpc,
    type BaseRouterContext,
} from "@microsoft/vscode-ext-webview";

import type * as vscode from "vscode";
import { ExtensionMetadataService } from "../services/extensionMetadataService";
import { ExtensionGroupService } from "../services/extensionGroupService";

export type RouterContext = BaseRouterContext & {
    extensionMetadataService: ExtensionMetadataService;
    webview: vscode.Webview;
    extensionGroupService: ExtensionGroupService;
};

export const trpc = initWebviewTrpc<RouterContext>();
