import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { resolve } from "node:path";

import tailwind from "@tailwindcss/vite";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => ({
    plugins: [
        svelte({
            compilerOptions: {
                runes: true,
            },
        }),
        tailwind({
            optimize: {
                minify: mode !== "development",
            },
        }),
    ],
    base: "./",
    root: "src/webview",
    build: {
        outDir: resolve(projectRoot, "dist/webview"),
        emptyOutDir: true,
        rolldownOptions: {
            output: {
                entryFileNames: "assets/[name].js",
                chunkFileNames: "assets/[name].js",
                assetFileNames: "assets/[name].[ext]",
            },
        },
        minify: mode !== "development",
        cssMinify: mode !== "development",
        sourcemap: mode === "development",
    },
    resolve: {
        alias: { "~": resolve(projectRoot, "src") },
    },
}));
