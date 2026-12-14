import * as vscode from "vscode";
import * as path from "node:path";
import * as os from "node:os";
import { access, readdir } from "node:fs/promises";
import { readJson, readOptionalJson } from "./json";

export interface InstalledExtension {
    identifier: { id: string };
    relativeLocation?: string;
    location?: { path: string; scheme: string };
    metadata?: { isApplicationScoped?: boolean };
    root?: string;
}

export interface ExtensionInstallation {
    root: string;
    manifest: string;
    customProfile: boolean;
    profilesRoot: string;
}

const installationKey = "verifiedExtensionInstallation";
const verifiedInstallations = new WeakMap<
    vscode.ExtensionContext,
    ExtensionInstallation
>();

export async function getExtensionInstallation(
    context: vscode.ExtensionContext,
): Promise<ExtensionInstallation> {
    const remembered =
        verifiedInstallations.get(context) ??
        context.globalState?.get<ExtensionInstallation>(installationKey);
    if (remembered?.profilesRoot) {
        try {
            await access(remembered.manifest);
            return remembered;
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        }
    }
    const insiders = vscode.env.appName.includes("Insiders");
    const profileRoot = path.resolve(context.globalStorageUri.fsPath, "../..");
    const customProfile =
        path.basename(path.dirname(profileRoot)) === "profiles";
    if (vscode.env.remoteName === "wsl") {
        // A profile-specific path is a hint, but globalStorageUri is often shared.
        // Successful installs bind the actual destination rather than guessing it.
        const installation = await getWindowsInstallation(
            "/mnt/c/Users",
            customProfile ? path.basename(profileRoot) : undefined,
        );
        // Enabled packs can identify the current window's profile. This API is
        // only a hint: installed/disabled extensions still come from disk.
        const knownGroups =
            vscode.extensions?.all
                .filter(
                    (extension) =>
                        extension.packageJSON.extgroups?.generated === true,
                )
                .map((extension) => extension.id.toLowerCase()) ?? [];
        if (knownGroups.length) {
            const matches = [];
            for (const candidate of await profileInstallations(installation)) {
                const entries = await readOptionalJson<InstalledExtension[]>(
                    candidate.manifest,
                    [],
                );
                if (
                    knownGroups.every((id) =>
                        entries.some(
                            (entry) => entry.identifier.id.toLowerCase() === id,
                        ),
                    )
                )
                    matches.push(candidate);
            }
            if (matches.length === 1) {
                await rememberInstallation(context, matches[0]);
                return matches[0];
            }
        }
        return installation;
    }
    if (vscode.env.remoteName)
        throw new Error(
            "ExtGroups currently supports desktop VS Code and WSL with Windows extensions.",
        );
    const root =
        process.env.VSCODE_EXTENSIONS ??
        path.join(
            os.homedir(),
            insiders ? ".vscode-insiders" : ".vscode",
            "extensions",
        );
    return {
        root,
        customProfile,
        profilesRoot: customProfile
            ? path.dirname(profileRoot)
            : path.join(profileRoot, "profiles"),
        manifest: customProfile
            ? path.join(profileRoot, "extensions.json")
            : path.join(root, "extensions.json"),
    };
}

export async function getWindowsInstallation(
    usersRoot = "/mnt/c/Users",
    activeProfileId?: string,
): Promise<ExtensionInstallation> {
    const insiders = vscode.env.appName.includes("Insiders");
    const codeFolder = insiders ? "Code - Insiders" : "Code";
    const workspace =
        vscode.workspace.workspaceFile ??
        vscode.workspace.workspaceFolders?.[0]?.uri;
    const candidates: {
        userRoot: string;
        profile: string;
        explicit: boolean;
        hasActiveProfile: boolean;
    }[] = [];
    for (const user of await readdir(usersRoot, { withFileTypes: true })) {
        if (!user.isDirectory()) continue;
        const userRoot = path.join(usersRoot, user.name);
        const storage = await readOptionalJson<{
            profileAssociations?: { workspaces?: Record<string, string> };
        } | null>(
            path.join(
                userRoot,
                "AppData",
                "Roaming",
                codeFolder,
                "User",
                "globalStorage",
                "storage.json",
            ),
            null,
        );
        if (!storage) continue;
        const association = Object.entries(
            storage.profileAssociations?.workspaces ?? {},
        ).find(([uri]) => {
            if (!workspace) return false;
            const stored = vscode.Uri.parse(uri);
            return (
                stored.toString() === workspace.toString() ||
                (workspace.scheme === "file" &&
                    stored.scheme === "vscode-remote" &&
                    stored.authority.toLowerCase() ===
                        `wsl+${process.env.WSL_DISTRO_NAME ?? ""}`.toLowerCase() &&
                    stored.path === workspace.path)
            );
        });
        // Validate before using a profile ID as a directory name.
        if (activeProfileId && !/^[\w-]+$/.test(activeProfileId))
            throw new Error("Invalid VS Code profile ID");
        let hasActiveProfile = false;
        if (activeProfileId && activeProfileId !== "__default__profile__") {
            try {
                await access(
                    path.join(
                        userRoot,
                        "AppData",
                        "Roaming",
                        codeFolder,
                        "User",
                        "profiles",
                        activeProfileId,
                    ),
                );
                hasActiveProfile = true;
            } catch (error) {
                if ((error as NodeJS.ErrnoException).code !== "ENOENT")
                    throw error;
            }
        }
        candidates.push({
            userRoot,
            profile:
                activeProfileId ?? association?.[1] ?? "__default__profile__",
            explicit: !!association,
            hasActiveProfile,
        });
    }
    const active = candidates.filter((candidate) => candidate.hasActiveProfile);
    const explicit = candidates.filter((candidate) => candidate.explicit);
    const matches = active.length
        ? active
        : explicit.length
          ? explicit
          : candidates;
    if (matches.length !== 1)
        throw new Error(
            "Could not uniquely determine the Windows VS Code user/profile for this workspace.",
        );
    const { userRoot, profile } = matches[0];
    if (!/^[\w-]+$/.test(profile))
        throw new Error("Invalid VS Code profile ID");
    const root = path.join(
        userRoot,
        insiders ? ".vscode-insiders" : ".vscode",
        "extensions",
    );
    const customProfile = profile !== "__default__profile__";
    return {
        root,
        customProfile,
        profilesRoot: path.join(
            userRoot,
            "AppData",
            "Roaming",
            codeFolder,
            "User",
            "profiles",
        ),
        manifest: customProfile
            ? path.join(
                  userRoot,
                  "AppData",
                  "Roaming",
                  codeFolder,
                  "User",
                  "profiles",
                  profile,
                  "extensions.json",
              )
            : path.join(root, "extensions.json"),
    };
}

export async function profileInstallations(
    installation: ExtensionInstallation,
): Promise<ExtensionInstallation[]> {
    const defaults = {
        ...installation,
        customProfile: false,
        manifest: path.join(installation.root, "extensions.json"),
    };
    let profiles;
    try {
        profiles = await readdir(installation.profilesRoot, {
            withFileTypes: true,
        });
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT")
            return [defaults];
        throw error;
    }
    return [
        defaults,
        ...profiles
            .filter((entry) => entry.isDirectory())
            .map((entry) => ({
                ...installation,
                customProfile: true,
                manifest: path.join(
                    installation.profilesRoot,
                    entry.name,
                    "extensions.json",
                ),
            })),
    ];
}

async function rememberInstallation(
    context: vscode.ExtensionContext,
    installation: ExtensionInstallation,
): Promise<void> {
    verifiedInstallations.set(context, installation);
    // globalState is profile-scoped even when globalStorageUri is shared.
    await context.globalState?.update(installationKey, installation);
}

export async function locateInstalledGroup(
    context: vscode.ExtensionContext,
    groupId: string,
    version: string,
): Promise<void> {
    const installation = await getExtensionInstallation(context);
    const matches: ExtensionInstallation[] = [];
    for (const candidate of await profileInstallations(installation)) {
        const entries = await readOptionalJson<InstalledExtension[]>(
            candidate.manifest,
            [],
        );
        const entry = entries.find(
            (item) =>
                item.identifier.id.toLowerCase() === groupId.toLowerCase(),
        );
        if (!entry) continue;
        const manifest = await readJson<InstalledManifest>(
            path.join(
                extensionDirectory({ ...entry, root: candidate.root }),
                "package.json",
            ),
        );
        if (
            manifest.extgroups?.generated === true &&
            manifest.version === version
        )
            matches.push(candidate);
    }
    // Existing updates can appear in several profiles. Prefer the previously
    // verified profile; a newly generated UUID otherwise has one destination.
    const match =
        matches.find(
            (candidate) => candidate.manifest === installation.manifest,
        ) ?? (matches.length === 1 ? matches[0] : undefined);
    if (!match)
        throw new Error(
            `VS Code completed the install, but ExtGroups could not locate ${groupId}@${version} in a unique profile under ${installation.profilesRoot}.`,
        );
    await rememberInstallation(context, match);
}

export async function getInstalledExtensions(
    context: vscode.ExtensionContext,
): Promise<InstalledExtension[]> {
    const installation = await getExtensionInstallation(context);
    const defaults = await readOptionalJson<InstalledExtension[]>(
        path.join(installation.root, "extensions.json"),
        [],
    );
    const extensions = installation.customProfile
        ? [
              ...defaults.filter((item) => item.metadata?.isApplicationScoped),
              ...(await readOptionalJson<InstalledExtension[]>(
                  installation.manifest,
                  [],
              )),
          ]
        : defaults;
    return [
        ...new Map(
            extensions.map((item) => [
                item.identifier.id.toLowerCase(),
                { ...item, root: installation.root },
            ]),
        ).values(),
    ];
}

export function extensionDirectory(extension: InstalledExtension): string {
    if (
        !extension.root ||
        !extension.relativeLocation ||
        path.basename(extension.relativeLocation) !==
            extension.relativeLocation ||
        extension.relativeLocation === "." ||
        extension.relativeLocation === ".."
    ) {
        throw new Error(
            `Invalid extension location for ${extension.identifier.id}`,
        );
    }
    return path.join(extension.root, extension.relativeLocation);
}

export async function readInstalledManifests(context: vscode.ExtensionContext) {
    return Promise.all(
        (await getInstalledExtensions(context)).map(async (extension) => {
            const directory = extensionDirectory(extension);
            const manifest = await readJson<InstalledManifest>(
                path.join(directory, "package.json"),
            );
            return { id: extension.identifier.id, directory, manifest };
        }),
    );
}

export interface InstalledManifest {
    name?: string;
    publisher?: string;
    version?: string;
    displayName?: string;
    description?: string;
    icon?: string;
    extensionPack?: string[];
    extgroups?: { generated?: boolean; version?: string; icon?: string };
}
