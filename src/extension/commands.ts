import * as vscode from "vscode";
import { ExtensionGroupService } from "~/extension/services/extensionGroupService";
import { readInstalledManifests } from "~/extension/utils/installedExtensions";

export function registerGroupCommands(context: vscode.ExtensionContext): void {
    const service = new ExtensionGroupService(context);
    const selectGroup = async () => {
        const groups = await service.list();
        if (!groups.length) {
            void vscode.window.showInformationMessage("No extension groups found.");
            return undefined;
        }
        const selected = await vscode.window.showQuickPick(
            groups.map((group) => ({ label: group.name, description: group.id, group })),
            { placeHolder: "Select an extension group" },
        );
        return selected?.group;
    };
    const nameInput = (value = "") => vscode.window.showInputBox({
        prompt: "Enter a group name",
        value,
        validateInput: (name) => !name.trim() ? "Enter a group name" : name.trim().length > 100 ? "Name must be at most 100 characters" : undefined,
    });
    const register = (name: string, action: () => Promise<void>) => {
        context.subscriptions.push(vscode.commands.registerCommand(`extgroups.${name}`, async () => {
            try { await action(); } catch (error) {
                void vscode.window.showErrorMessage(`ExtGroups: ${error instanceof Error ? error.message : String(error)}`);
            }
        }));
    };
    register("createGroup", async () => {
        const name = await nameInput();
        if (name !== undefined) await service.create({ name, icon: "codicon:extensions", extensionIds: [] });
    });
    register("editGroup", async () => {
        const group = await selectGroup();
        if (!group) return;
        const name = await nameInput(group.name);
        if (name !== undefined && name.trim() !== group.name) await service.update(group.id, { name }, group.version);
    });
    register("deleteGroup", async () => {
        const group = await selectGroup();
        if (!group) return;
        const answer = await vscode.window.showWarningMessage(`Delete ${group.name}? Its extensions will remain installed.`, { modal: true }, "Delete");
        if (answer === "Delete") await service.delete(group.id);
    });
    const changeMembers = async (add: boolean) => {
        const group = await selectGroup();
        if (!group) return;
        const members = new Set(group.extensionIds.map((id) => id.toLowerCase()));
        const installed = await readInstalledManifests(context);
        const labels = new Map(installed.map(({ id, manifest }) => [id.toLowerCase(), manifest.displayName || manifest.name || id]));
        const ids = add
            ? installed.filter(({ id, manifest }) => !manifest.extgroups?.generated && id.toLowerCase() !== context.extension.id.toLowerCase() && !members.has(id.toLowerCase())).map(({ id }) => id)
            : group.extensionIds;
        if (!ids.length) {
            void vscode.window.showInformationMessage(add ? "No extensions available to add." : "This group has no extensions to remove.");
            return;
        }
        const selected = await vscode.window.showQuickPick(ids.map((id) => ({ label: labels.get(id.toLowerCase()) || id, description: id, id })), { canPickMany: true, placeHolder: add ? "Select extensions to add" : "Select extensions to remove" });
        if (!selected?.length) return;
        const chosen = new Set(selected.map((item) => item.id.toLowerCase()));
        const extensionIds = add ? [...group.extensionIds, ...selected.map((item) => item.id)] : group.extensionIds.filter((id) => !chosen.has(id.toLowerCase()));
        await service.update(group.id, { extensionIds }, group.version);
    };
    register("addExtension", () => changeMembers(true));
    register("removeExtension", () => changeMembers(false));
}
