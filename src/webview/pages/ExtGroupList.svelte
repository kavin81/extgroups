<script lang="ts">
    import Icon, { addCollection } from "@iconify/svelte";
    import {
        CirclePlus,
        ChevronRight,
        Pencil,
        Trash,
        RefreshCw,
    } from "@lucide/svelte/icons";

    import { resource } from "runed";

    import ExtList from "~/webview/components/ExtList.svelte";

    import { Button } from "~/webview/components/ui/button";
    import * as Collapsible from "~/webview/components/ui/collapsible";

    import { client } from "~/webview/lib/trpc";
    import { groupIconCollections } from "~/shared/extensionGroups/icons";
    import type { ExtensionGroup } from "~/shared/extensionGroups/types";
    import type { ExtensionMetadata } from "~/shared/extensions/types";

    let {
        onCreate,
        onEdit,
    }: { onCreate: () => void; onEdit: (groupId: string) => void } = $props();
    const data = resource(
        () => true,
        async () => {
            const [groups, extensions] = await Promise.all([
                client.extensionGroups.list.query(),
                client.extensions.list.query(),
            ]);
            return { groups, extensions };
        },
        {
            initialValue: {
                groups: [] as ExtensionGroup[],
                extensions: [] as ExtensionMetadata[],
            },
        },
    );
    $effect.pre(() =>
        groupIconCollections.forEach((collection) => addCollection(collection)),
    );
    const installedById = $derived(
        new Map(
            data.current.extensions.map((extension: ExtensionMetadata) => [
                extension.id.toLowerCase(),
                extension,
            ]),
        ),
    );
    let deleting = $state<string | null>(null);
    let confirmDelete = $state<string | null>(null);
    let error = $state("");

    function members(group: ExtensionGroup): ExtensionMetadata[] {
        return group.extensionIds.map(
            (id: string): ExtensionMetadata =>
                (installedById.get(id.toLowerCase()) as
                    | ExtensionMetadata
                    | undefined) ?? {
                    id,
                    displayName: id,
                    description: "Not currently installed",
                    icon: "",
                    extensionUri: "",
                },
        );
    }

    async function deleteGroup(group: ExtensionGroup) {
        if (deleting) return;
        deleting = group.id;
        error = "";
        try {
            await client.extensionGroups.delete.mutate({ groupId: group.id });
            confirmDelete = null;
            await data.refetch();
        } catch (err) {
            error = err instanceof Error ? err.message : String(err);
        } finally {
            deleting = null;
        }
    }
</script>

<div class="space-y-4">
    <Button
        variant="outline"
        class="w-full justify-center gap-2"
        onclick={onCreate}
        disabled={!!deleting}><CirclePlus />New Group</Button
    >
    <div class="flex items-center justify-between gap-2">
        <h1 class="text-xs font-medium tracking-wide uppercase">My Groups</h1>
        <div class="text-muted-foreground flex items-center gap-2">
            <span class="text-xs"
                >{data.current.groups.length}
                {data.current.groups.length === 1 ? "group" : "groups"}</span
            >
            <Button
                variant="ghost"
                size="icon"
                aria-label="Refresh groups"
                disabled={data.loading || !!deleting}
                onclick={() => data.refetch()}
                ><RefreshCw
                    class={data.loading ? "animate-spin" : ""}
                /></Button
            >
        </div>
    </div>

    {#if error || data.error}<p role="alert" class="text-destructive text-sm">
            {error || data.error?.message}
        </p>{/if}
    {#if data.loading && !data.current.groups.length}
        <p role="status" class="text-muted-foreground py-4 text-sm">
            Loading groups…
        </p>
    {:else if !data.error && !data.current.groups.length}
        <p class="text-muted-foreground py-4 text-center text-sm">
            Create your first group.
        </p>
    {/if}

    <div class="space-y-2">
        {#each data.current.groups as group (group.id)}
            <Collapsible.Root class="overflow-hidden rounded-lg border">
                <div class="bg-muted/30 flex items-center gap-1 px-2 py-1">
                    <Collapsible.Trigger
                        class="group focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-2 rounded-md py-2 text-left text-sm outline-none focus-visible:ring-2"
                    >
                        <ChevronRight
                            class="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-90"
                        />
                        <Icon icon={group.icon} class="size-5 shrink-0" />
                        <span class="min-w-0 flex-1 truncate font-medium"
                            >{group.name}</span
                        >
                        <span
                            class="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs"
                            >{group.extensionIds.length}</span
                        >
                    </Collapsible.Trigger>
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${group.name}`}
                        title="Edit group"
                        disabled={!!deleting}
                        onclick={() => onEdit(group.id)}><Pencil /></Button
                    >
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${group.name}`}
                        title="Delete group"
                        disabled={!!deleting}
                        onclick={() =>
                            (confirmDelete =
                                confirmDelete === group.id ? null : group.id)}
                        ><Trash /></Button
                    >
                </div>
                {#if confirmDelete === group.id}
                    <div class="space-y-2 border-t p-3">
                        <p class="text-sm">
                            Delete “{group.name}”? Its extensions will stay
                            installed.
                        </p>
                        <div class="flex gap-2">
                            <Button
                                variant="destructive"
                                size="sm"
                                disabled={!!deleting}
                                onclick={() => deleteGroup(group)}
                                >{deleting === group.id
                                    ? "Deleting…"
                                    : "Delete Group"}</Button
                            >
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!!deleting}
                                onclick={() => (confirmDelete = null)}
                                >Cancel</Button
                            >
                        </div>
                    </div>
                {/if}
                <Collapsible.Content class="border-t p-2">
                    {#if group.extensionIds.length}<ExtList
                            extensions={members(group)}
                        />{:else}<p
                            class="text-muted-foreground px-2 py-3 text-sm"
                        >
                            No extensions yet.
                        </p>{/if}
                </Collapsible.Content>
            </Collapsible.Root>
        {/each}
    </div>
</div>
