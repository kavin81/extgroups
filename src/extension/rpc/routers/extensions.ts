import * as vscode from "vscode";
import type { ExtensionMetadata } from "~/shared/extensions/types";
import { trpc } from "../trpc";

import {
    listExtensionsSchema,
    getExtensionSchema,
} from "~/shared/extensions/schema";

function prepareForWebview(
    webview: vscode.Webview,
    extensions: ExtensionMetadata[],
): ExtensionMetadata[] {
    const roots = [...(webview.options.localResourceRoots ?? [])];
    const existing = new Set(roots.map((root) => root.toString()));
    for (const extension of extensions) {
        if (!existing.has(extension.extensionUri)) {
            roots.push(vscode.Uri.parse(extension.extensionUri));
            existing.add(extension.extensionUri);
        }
    }
    webview.options = { ...webview.options, localResourceRoots: roots };
    return extensions.map((extension) => ({
        ...extension,
        icon: extension.icon
            ? webview.asWebviewUri(vscode.Uri.parse(extension.icon)).toString()
            : "",
    }));
}

export const extensionsRouter = trpc.router({
    list: trpc.publicProcedure
        .input(listExtensionsSchema)
        .query(async ({ ctx, input }) =>
            prepareForWebview(
                ctx.webview,
                await ctx.extensionMetadataService.list(input?.filter),
            ),
        ),
    get: trpc.publicProcedure
        .input(getExtensionSchema)
        .query(async ({ ctx, input }) => {
            const extension = await ctx.extensionMetadataService.get(
                input.extensionId,
            );
            return extension
                ? prepareForWebview(ctx.webview, [extension])[0]
                : null;
        }),
});
