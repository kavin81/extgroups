# ExtGroups

VS Code extension for creating and managing extension groups. Use pnpm.

- `src/extension`: extension host, VS Code integration, services and RPC routers.
- `src/webview`: Svelte 5 webview UI, built with Tailwind CSS.
- `src/shared`: types and schemas shared by the host and webview.
- `packages/tailwind-vscode-webview`: separate theme-token CSS package.

Keep host and webview responsibilities separate; use the existing RPC layer and shared schemas for communication. Follow existing Svelte, TypeScript and formatting conventions.

- `pnpm run check`: type-check the source, including Svelte components.
- `pnpm run build`: build both extension and webview into `dist`.
- `pnpm run watch`: watch both builds during development.

Run the relevant checks after changes. `check` covers `src`, not the root Vite config files. Treat `dist` as build output.
