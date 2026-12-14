import { z } from "zod";

export const extensionFilterSchema = z.object({
    userGenerated: z.boolean().optional(),
});

export const listExtensionsSchema = z
    .object({
        filter: extensionFilterSchema.optional(),
    })
    .optional();

export const getExtensionSchema = z.object({
    extensionId: z.string(),
});
