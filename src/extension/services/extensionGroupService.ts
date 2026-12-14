import * as vscode from "vscode";
import { randomUUID } from "node:crypto";
import type {
    ExtensionGroup,
    CreateExtensionGroupParams,
    UpdateExtensionGroupParams,
} from "~/shared/extensionGroups/types";
import { createExtensionGroupSchema } from "~/shared/extensionGroups/schema";
import { defaultGroupIcon } from "~/shared/extensionGroups/icons";
import {
    readInstalledManifests,
    locateInstalledGroup,
} from "~/extension/utils/installedExtensions";
import { installVsix } from "~/extension/utils/vsix/installVsix";
import {
    buildGroupVsix,
    nextGroupVersion,
    renderGroupIcon,
} from "~/extension/utils/vsix/groupVsix";

export class ExtensionGroupService {
    private mutations: Promise<unknown> = Promise.resolve();

    constructor(private readonly context: vscode.ExtensionContext) {}

    public async list(): Promise<ExtensionGroup[]> {
        const manifests = await readInstalledManifests(this.context);
        return manifests
            .flatMap(({ id, manifest }) => {
                if (
                    manifest.extgroups?.generated !== true ||
                    !id.toLowerCase().startsWith("extgroups.group-")
                )
                    return [];
                if (!manifest.version || !Array.isArray(manifest.extensionPack))
                    return [];
                return [
                    {
                        id,
                        name: manifest.displayName || manifest.name || id,
                        icon: manifest.extgroups.icon || defaultGroupIcon,
                        version: manifest.version,
                        extensionIds: manifest.extensionPack,
                    },
                ];
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    public async get(groupId: string): Promise<ExtensionGroup> {
        const group = (await this.list()).find(
            (item) => item.id.toLowerCase() === groupId.toLowerCase(),
        );
        if (!group)
            throw new Error(
                "This extension group is no longer installed. Refresh the group list.",
            );
        return group;
    }

    public create(params: CreateExtensionGroupParams): Promise<ExtensionGroup> {
        return this.mutate(async () => {
            const group = {
                ...createExtensionGroupSchema.parse(params),
                id: `extgroups.group-${randomUUID()}`,
                version: "1.0.0",
            };
            await this.validateMembers(group);
            await this.install(group);
            this.notify(`Created ${group.name}.`);
            return group;
        });
    }

    public update(
        groupId: string,
        changes: UpdateExtensionGroupParams["changes"],
        expectedVersion?: string,
    ): Promise<ExtensionGroup> {
        return this.mutate(async () => {
            const previous = await this.get(groupId);
            if (expectedVersion && previous.version !== expectedVersion)
                throw new Error(
                    "This group changed since you opened it. Reopen it before saving.",
                );
            const group = {
                ...createExtensionGroupSchema.parse({
                    ...previous,
                    ...changes,
                }),
                id: previous.id,
                version: nextGroupVersion(previous.version),
            };
            await this.validateMembers(group, previous.extensionIds);
            await this.install(group);
            this.notify(`Updated ${group.name}.`);
            return group;
        });
    }

    public delete(groupId: string): Promise<void> {
        return this.mutate(async () => {
            const group = await this.get(groupId);
            // The uninstall command recursively removes pack members. Install an empty
            // revision first so deleting a group never uninstalls its member extensions.
            const empty = {
                ...group,
                extensionIds: [],
                version: nextGroupVersion(group.version),
            };
            await this.install(empty);
            try {
                await vscode.commands.executeCommand(
                    "workbench.extensions.uninstallExtension",
                    group.id,
                );
                if (
                    (await this.list()).some(
                        (item) =>
                            item.id.toLowerCase() === group.id.toLowerCase(),
                    )
                ) {
                    throw new Error(
                        "VS Code did not uninstall the group. Refresh and try again.",
                    );
                }
            } catch (error) {
                try {
                    await this.install({
                        ...group,
                        version: nextGroupVersion(empty.version),
                    });
                } catch (restoreError) {
                    throw new Error(
                        `Could not delete the group or restore its membership: ${String(restoreError)}. Original members: ${group.extensionIds.join(", ")}`,
                    );
                }
                throw error;
            }
            this.notify(
                `Deleted ${group.name}. Its extensions remain installed.`,
            );
        });
    }

    private async validateMembers(
        group: ExtensionGroup,
        previousIds: string[] = [],
    ): Promise<void> {
        group.extensionIds = [
            ...new Set(group.extensionIds.map((id) => id.toLowerCase())),
        ];
        const installed = await readInstalledManifests(this.context);
        const allowed = new Set([
            ...installed
                .filter(
                    ({ id, manifest }) =>
                        !manifest.extgroups?.generated &&
                        id.toLowerCase() !==
                            this.context.extension.id.toLowerCase(),
                )
                .map(({ id }) => id.toLowerCase()),
            ...previousIds.map((id) => id.toLowerCase()),
        ]);
        if (
            group.extensionIds.some(
                (id) => id === group.id.toLowerCase() || !allowed.has(id),
            )
        ) {
            throw new Error(
                "Groups may contain installed extensions, but cannot contain themselves or other generated groups.",
            );
        }
    }

    private async install(group: ExtensionGroup): Promise<void> {
        const png = await renderGroupIcon(
            group.icon,
            this.context.asAbsolutePath("dist/resvg.wasm"),
        );
        const archive = buildGroupVsix(group, png);
        await installVsix(archive);
        await locateInstalledGroup(this.context, group.id, group.version);
        const installed = await this.get(group.id);
        if (installed.version !== group.version) {
            throw new Error(
                "VS Code did not install the new group version. Try saving again.",
            );
        }
    }

    private mutate<T>(operation: () => Promise<T>): Promise<T> {
        const result = this.mutations.then(operation);
        this.mutations = result.catch(() => undefined);
        return result;
    }

    private notify(message: string): void {
        // Packs have no running code; VS Code refreshes them after install/uninstall.
        // Keep a reload available if another extension requires it, without tearing
        // down the webview before its mutation response has been delivered.
        void vscode.window
            .showInformationMessage(message, "Reload Window")
            .then((action) => {
                if (action)
                    return vscode.commands.executeCommand(
                        "workbench.action.reloadWindow",
                    );
            });
    }
}
