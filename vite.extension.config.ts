import { defineConfig } from "vite";
import { readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export default defineConfig(({ mode }) => ({
    ssr: { noExternal: true },
    plugins: [
        {
            name: "bundle-resvg-wasm",
            buildStart() {
                if (mode !== "development") rmSync("dist/extension.js.map", { force: true });
            },
            generateBundle() {
                this.emitFile({
                    type: "asset",
                    fileName: "resvg.wasm",
                    source: readFileSync(
                        require.resolve("@resvg/resvg-wasm/index_bg.wasm"),
                    ),
                });
            },
        },
    ],
    build: {
        target: "node18",
        ssr: "src/extension/index.ts",

        outDir: "dist",
        emptyOutDir: false,

        minify: mode !== "development",
        sourcemap: mode === "development",

        rolldownOptions: {
            external: ["vscode", /^node:/],
            output: { entryFileNames: "extension.js" },
        },
    },
}));
