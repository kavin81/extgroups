import * as vscode from "vscode";
import * as path from "node:path";
import { readInstalledManifests } from "~/extension/utils/installedExtensions";
import { readOptionalJson } from "~/extension/utils/json";
import type {
    ExtensionMetadata,
    ExtensionFilter,
} from "~/shared/extensions/types";

export class ExtensionMetadataService {
    constructor(private readonly context: vscode.ExtensionContext) {}

    public async list(filter?: ExtensionFilter): Promise<ExtensionMetadata[]> {
        const extensions = await readInstalledManifests(this.context);
        return Promise.all(
            extensions
                .filter(
                    ({ manifest }) =>
                        filter?.userGenerated === undefined ||
                        (manifest.extgroups?.generated === true) ===
                            filter.userGenerated,
                )
                .map(async ({ id, directory, manifest }) => {
                    const messages = [
                        manifest.displayName,
                        manifest.description,
                    ].some((value) => value?.startsWith("%"))
                        ? await readOptionalJson<Record<string, string>>(
                              path.join(directory, "package.nls.json"),
                              {},
                          )
                        : {};
                    const localize = (value: string) =>
                        value.replace(
                            /^%(.+)%$/,
                            (original, key: string) =>
                                messages[key] ?? original,
                        );
                    const iconPath = manifest.icon
                        ? path.resolve(directory, manifest.icon)
                        : "";
                    const relative = iconPath
                        ? path.relative(directory, iconPath)
                        : "";
                    const icon =
                        relative &&
                        relative !== ".." &&
                        !relative.startsWith(`..${path.sep}`) &&
                        !path.isAbsolute(relative)
                            ? vscode.Uri.file(iconPath).toString()
                            : "";
                    return {
                        id,
                        displayName: localize(
                            manifest.displayName || manifest.name || id,
                        ),
                        description: localize(manifest.description || ""),
                        icon,
                        extensionUri: vscode.Uri.file(directory).toString(),
                    };
                }),
        );
    }

    public async get(extensionId: string): Promise<ExtensionMetadata | null> {
        return (
            (await this.list()).find(
                (item) => item.id.toLowerCase() === extensionId.toLowerCase(),
            ) ?? null
        );
    }
}
