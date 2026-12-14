import html from "html-template-tag";

export function statusHtml(message: string): string {
    return html`<!doctype html>
        <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <meta
                    http-equiv="Content-Security-Policy"
                    content="default-src 'none';"
                />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1.0"
                />
                <title>ExtGroups</title>
            </head>
            <body>
                <p role="status">${message}</p>
            </body>
        </html>`;
}
