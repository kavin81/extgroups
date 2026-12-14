import type { z } from "zod";
import type {
    createExtensionGroupSchema,
    updateExtensionGroupSchema,
    deleteExtensionGroupSchema,
} from "./schema";

export interface ExtensionGroup {
    id: string;
    name: string;
    icon: string;
    version: string;
    extensionIds: string[];
}

export type CreateExtensionGroupParams = z.infer<
    typeof createExtensionGroupSchema
>;

export type UpdateExtensionGroupParams = z.infer<
    typeof updateExtensionGroupSchema
>;

export type DeleteExtensionGroupParams = z.infer<
    typeof deleteExtensionGroupSchema
>;
