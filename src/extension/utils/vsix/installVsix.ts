import * as vscode from "vscode";
import * as path from "node:path";
import * as os from "node:os";
import { mkdtemp, rm, writeFile } from "node:fs/promises";

export async function installVsix(archive: Uint8Array): Promise<void> {
    const directory = await mkdtemp(path.join(os.tmpdir(), "extgroups-"));
    const file = path.join(directory, "group.vsix");
    try {
        await writeFile(file, archive);
        // The URI belongs to this extension host's filesystem. VS Code maps it
        // across the remote boundary and transfers it to the selected installer.
        await vscode.commands.executeCommand(
            "workbench.extensions.installExtension",
            vscode.Uri.file(file),
        );
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
}
