import { connectTrpc } from "@microsoft/vscode-ext-webview/webview";
import type { AppRouter } from "~/extension/rpc";

const { client } = connectTrpc<AppRouter>(acquireVsCodeApi());

export { client };
