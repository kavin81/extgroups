import { readFile } from "node:fs/promises";

export async function readJson<T>(file: string): Promise<T> {
    return JSON.parse(await readFile(file, "utf8")) as T;
}

// Only a missing file gets a fallback; corrupt JSON and permission errors surface.
export async function readOptionalJson<T>(
    file: string,
    fallback: T,
): Promise<T> {
    try {
        return await readJson<T>(file);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
        throw error;
    }
}
