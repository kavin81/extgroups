import type { z } from "zod";
import type { extensionFilterSchema } from "./schema";

export type ExtensionFilter = z.infer<typeof extensionFilterSchema>;

export interface ExtensionMetadata {
    id: string;
    displayName: string;
    description: string;
    icon: string;
    extensionUri: string;
}
