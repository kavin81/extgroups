import { initWasm, Resvg } from "@resvg/resvg-wasm";
import { getIconData, iconToSVG } from "@iconify/utils";
import { strToU8, zipSync } from "fflate";
import vsixTemplate from "./vsixManifest.xml?raw";
import contentTypes from "./contentTypes.xml?raw";
import { readFile } from "node:fs/promises";
import { groupIconCollections } from "~/shared/extensionGroups/icons";
import type { ExtensionGroup } from "~/shared/extensionGroups/types";
import html from "html-template-tag";

let wasmReady: Promise<void> | undefined;
export async function renderGroupIcon(
    icon: string,
    wasmPath: string,
): Promise<Uint8Array> {
    const [prefix, name] = icon.split(":");
    if (!prefix || !name) throw new Error(`Invalid group icon: ${icon}`);
    const collection = groupIconCollections.find(
        (item: any) => item.prefix === prefix,
    );
    if (!collection)
        throw new Error(`Unknown group icon collection: ${prefix}`);
    const data = collection && getIconData(collection, name);
    if (!data) throw new Error(`Unknown group icon: ${icon}`);
    wasmReady ??= readFile(wasmPath)
        .then((bytes) => initWasm(bytes))
        .catch((error) => {
            wasmReady = undefined;
            throw error;
        });
    await wasmReady;
    const svg = iconToSVG(data, { width: "128", height: "128" });
    const renderer = new Resvg(
        html`<svg
            xmlns="http://www.w3.org/2000/svg"
            width="128"
            height="128"
            viewBox="${svg.attributes.viewBox}"
            color="#60a5fa"
        >
            ${svg.body}
        </svg>`,
    );
    try {
        const image = renderer.render();
        try {
            return image.asPng().slice();
        } finally {
            image.free();
        }
    } finally {
        renderer.free();
    }
}

function escapeXml(value: string): string {
    return value.replace(
        /[&<>"']/g,
        (char) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&apos;",
            })[char]!,
    );
}

export function buildGroupVsix(
    group: ExtensionGroup,
    png: Uint8Array,
): Uint8Array {
    const [publisher, name] = group.id.split(".");
    const manifest = {
        name,
        publisher,
        displayName: group.name,
        version: group.version,
        description: `Extension group: ${group.name}`,
        engines: { vscode: "^1.85.0" },
        categories: ["Extension Packs"],
        // The pack contains Windows-installed extensions even when ExtGroups runs in WSL.
        extensionKind: ["ui"],
        extensionPack: group.extensionIds,
        icon: "icon.png",
        extgroups: {
            generated: true,
            version: group.version,
            icon: group.icon,
        },
    };
    const values: Record<string, string> = {
        id: name,
        publisher,
        version: group.version,
        displayName: group.name,
        description: manifest.description,
        extensionPack: group.extensionIds.join(","),
    };
    const vsixManifest = vsixTemplate.replace(
        /{{(id|publisher|version|displayName|description|extensionPack)}}/g,
        (_, key: string) => escapeXml(values[key]),
    );
    return zipSync({
        "[Content_Types].xml": strToU8(contentTypes),
        "extension.vsixmanifest": strToU8(vsixManifest),
        "extension/package.json": strToU8(JSON.stringify(manifest, null, 2)),
        "extension/icon.png": png,
    });
}

export function nextGroupVersion(version: string): string {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
    if (!match) throw new Error(`Unsupported group version: ${version}`);
    return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
}
