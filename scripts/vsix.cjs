const { mkdirSync, readFileSync } = require("node:fs");
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");

const { name, version } = JSON.parse(readFileSync("package.json", "utf8"));
const path = join("build", `${name}-${version}.vsix`);
const action = process.argv[2];
if (action !== "package" && action !== "publish") {
    throw new Error("Expected package or publish");
}
if (action === "package") mkdirSync("build", { recursive: true });
const args =
    action === "package"
        ? ["package", "--no-dependencies", "--out", path]
        : ["publish", "--packagePath", path];
const result = spawnSync(
    process.execPath,
    [require.resolve("@vscode/vsce/vsce"), ...args],
    { stdio: "inherit" },
);
if (result.error) throw result.error;
process.exit(result.status ?? 1);
