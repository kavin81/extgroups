import { trpc } from "./trpc";
import { extensionsRouter } from "./routers/extensions";
import { extensionGroupsRouter } from "./routers/extensionGroups";

export const appRouter = trpc.router({
    extensions: extensionsRouter,
    extensionGroups: extensionGroupsRouter,
});

export type AppRouter = typeof appRouter;

export { trpc };
export type { RouterContext } from "./trpc";
