# tailwind-vscode-webview

Tailwind CSS theme tokens for VS Code webviews. Use VS Code theme colors as utilities, with optional shadcn/ui theme mappings.

## Installation

Requires Tailwind CSS v4.

```sh
npm install tailwind-vscode-webview
# or
pnpm add tailwind-vscode-webview
# or
yarn add tailwind-vscode-webview
```

## Usage

Import the package after Tailwind in your CSS:

```css
@import "tailwindcss";
@import "tailwind-vscode-webview";
```

Use VS Code theme colors and theme variants in your webview:

```html
<button class="bg-button-background text-button-foreground hover:bg-button-hoverBackground">
  Save
</button>
<p class="vscode-dark:text-descriptionForeground">Your changes are saved.</p>
```

The `vscode-light`, `vscode-dark`, and `vscode-hc` variants follow the theme classes VS Code adds to the webview. Colors use the CSS variables provided by VS Code.

For shadcn/ui theme tokens, import the shadcn entry instead; it includes the VS Code mappings:

```css
@import "tailwindcss";
@import "tailwind-vscode-webview/shadcn";
```

You can then use classes such as `bg-background`, `text-foreground`, and `bg-primary`. See the [playground](./playground/USAGE.md) for a runnable example.

## License

[Apache 2.0](./LICENSE)
