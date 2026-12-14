import { trpc } from "../trpc";

import {
    createExtensionGroupSchema,
    getExtensionGroupSchema,
    updateExtensionGroupSchema,
    deleteExtensionGroupSchema,
} from "~/shared/extensionGroups/schema";

export const extensionGroupsRouter = trpc.router({
    list: trpc.publicProcedure.query(({ ctx }) =>
        ctx.extensionGroupService.list(),
    ),
    get: trpc.publicProcedure
        .input(getExtensionGroupSchema)
        .query(({ ctx, input }) =>
            ctx.extensionGroupService.get(input.groupId),
        ),
    create: trpc.publicProcedure
        .input(createExtensionGroupSchema)
        .mutation(({ ctx, input }) => ctx.extensionGroupService.create(input)),

    update: trpc.publicProcedure
        .input(updateExtensionGroupSchema)
        .mutation(({ ctx, input }) =>
            ctx.extensionGroupService.update(
                input.groupId,
                input.changes,
                input.expectedVersion,
            ),
        ),

    delete: trpc.publicProcedure
        .input(deleteExtensionGroupSchema)
        .mutation(({ ctx, input }) =>
            ctx.extensionGroupService.delete(input.groupId),
        ),
});
