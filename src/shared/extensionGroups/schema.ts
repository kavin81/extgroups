import { z } from "zod";

export const extensionIdSchema = z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]*\.[a-z0-9][a-z0-9-]*$/i, "Invalid extension ID");
export const createExtensionGroupSchema = z.object({
    name: z.string().trim().min(1, "Enter a group name").max(100),
    icon: z
        .string()
        .regex(/^(codicon|devicon|devicon-plain):[a-z0-9-]+$/)
        .default("codicon:extensions"),
    extensionIds: z.array(extensionIdSchema).max(1000),
});
export const getExtensionGroupSchema = z.object({ groupId: extensionIdSchema });
export const updateExtensionGroupSchema = getExtensionGroupSchema.extend({
    changes: createExtensionGroupSchema.partial().extend({
        icon: createExtensionGroupSchema.shape.icon.removeDefault().optional(),
    }),
    expectedVersion: z.string().optional(),
});
export const deleteExtensionGroupSchema = getExtensionGroupSchema;
