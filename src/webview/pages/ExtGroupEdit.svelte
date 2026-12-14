<script lang="ts">
    import { resource } from "runed";
    import {
        ArrowLeft,
        SearchIcon,
        CirclePlus,
        CircleMinus,
    } from "@lucide/svelte/icons";
    import { Input } from "~/webview/components/ui/input";
    import { Button } from "~/webview/components/ui/button";
    import * as Field from "~/webview/components/ui/field";
    import * as InputGroup from "~/webview/components/ui/input-group";
    import IconPicker from "~/webview/components/IconPicker.svelte";
    import ExtList from "~/webview/components/ExtList.svelte";
    import {
        groupIconCollections,
        defaultGroupIcon,
    } from "~/shared/extensionGroups/icons";
    import type { ExtensionGroup } from "~/shared/extensionGroups/types";
    import type { ExtensionMetadata } from "~/shared/extensions/types";
    import { client } from "~/webview/lib/trpc";

    interface Props {
        id?: string;
        onBack: () => void;
        onSave: () => void;
    }
    let { id, onBack, onSave }: Props = $props();
    let name = $state("");
    let icon = $state(defaultGroupIcon);
    let selectedIds = $state<string[]>([]);
    let search = $state("");
    let saving = $state(false);
    let saveError = $state("");
    const data = resource(
        () => id,
        async (
            groupId,
        ): Promise<{
            extensions: ExtensionMetadata[];
            group: ExtensionGroup | null;
        }> => {
            const [extensions, group] = await Promise.all([
                client.extensions.list.query({
                    filter: { userGenerated: false },
                }),
                groupId
                    ? client.extensionGroups.get.query({ groupId })
                    : Promise.resolve(null),
            ]);
            return { extensions, group };
        },
        {
            initialValue: {
                extensions: [] as ExtensionMetadata[],
                group: null as ExtensionGroup | null,
            },
        },
    );

    $effect(() => {
        const group = data.current.group;
        name = group?.name ?? "";
        icon = group?.icon ?? defaultGroupIcon;
        selectedIds =
            group?.extensionIds.map((id: string) => id.toLowerCase()) ?? [];
        search = "";
        saveError = "";
    });

    const installedById = $derived(
        new Map<string, ExtensionMetadata>(
            data.current.extensions.map((extension: ExtensionMetadata) => [
                extension.id.toLowerCase(),
                extension,
            ]),
        ),
    );
    const selected = $derived(
        selectedIds.map(
            (id) =>
                installedById.get(id) ?? {
                    id,
                    displayName: id,
                    description: "Not currently installed",
                    icon: "",
                    extensionUri: "",
                },
        ),
    );
    const available = $derived(
        data.current.extensions.filter(
            (extension: ExtensionMetadata) =>
                !selectedIds.includes(extension.id.toLowerCase()) &&
                `${extension.displayName} ${extension.id} ${extension.description}`
                    .toLowerCase()
                    .includes(search.trim().toLowerCase()),
        ),
    );

    async function save() {
        if (saving || data.loading || data.error || !name.trim()) return;
        saving = true;
        saveError = "";
        try {
            // postMessage cannot structured-clone Svelte's reactive proxies.
            const params = $state.snapshot({
                name: name.trim(),
                icon,
                extensionIds: selectedIds,
            });
            if (id) {
                await client.extensionGroups.update.mutate({
                    groupId: id,
                    changes: params,
                    expectedVersion: data.current.group?.version,
                });
            } else {
                await client.extensionGroups.create.mutate(params);
            }
            onSave();
        } catch (error) {
            saveError = error instanceof Error ? error.message : String(error);
        } finally {
            saving = false;
        }
    }
</script>

<div class="mb-4 flex items-center gap-2">
    <Button
        variant="ghost"
        size="icon"
        aria-label="Back to groups"
        onclick={onBack}
        disabled={saving}><ArrowLeft /></Button
    >
    <h1 class="text-sm font-normal">{id ? "Edit" : "Create"} Group</h1>
</div>

{#if data.loading}
    <p role="status" class="text-muted-foreground py-3 text-sm">
        Loading extensions…
    </p>
{:else if data.error}
    <p role="alert" class="text-destructive text-sm">{data.error.message}</p>
    <Button variant="outline" onclick={() => data.refetch()}>Try again</Button>
{/if}

<form
    onsubmit={(event) => {
        event.preventDefault();
        void save();
    }}
>
    <fieldset
        disabled={saving || data.loading || !!data.error}
        class="min-w-0 space-y-4 border-0 p-0"
    >
        <Field.Field orientation="horizontal">
            <IconPicker
                collections={groupIconCollections}
                defaultIcon={defaultGroupIcon}
                bind:value={icon}
                pageSize={100}
            />
            <Input
                type="text"
                class="text-sm"
                aria-label="Group name"
                placeholder="Group name"
                bind:value={name}
                maxlength={100}
                required
            />
        </Field.Field>

        <section aria-labelledby="group-extensions-heading" class="space-y-2">
            <h2 id="group-extensions-heading" class="text-sm font-normal">
                Extensions in group <span class="text-muted-foreground"
                    >({selected.length})</span
                >
            </h2>
            {#if selected.length}
                <ExtList
                    extensions={selected}
                    icon={CircleMinus}
                    actionLabel={(extension) =>
                        `Remove ${extension.displayName} from group`}
                    onAction={(extension) =>
                        (selectedIds = selectedIds.filter(
                            (id) => id !== extension.id.toLowerCase(),
                        ))}
                />
            {:else}
                <p class="text-muted-foreground py-2 text-sm">
                    No extensions added yet.
                </p>
            {/if}
        </section>

        <section
            aria-labelledby="available-extensions-heading"
            class="space-y-2"
        >
            <h2 id="available-extensions-heading" class="text-sm font-normal">
                Add Extensions
            </h2>
            <InputGroup.Root>
                <InputGroup.Input
                    class="text-sm"
                    placeholder="Search extensions..."
                    aria-label="Search installed extensions"
                    bind:value={search}
                />
                <InputGroup.Addon
                    ><SearchIcon
                        class="text-muted-foreground size-4"
                    /></InputGroup.Addon
                >
            </InputGroup.Root>
            {#if available.length}
                <ExtList
                    extensions={available}
                    icon={CirclePlus}
                    actionLabel={(extension) =>
                        `Add ${extension.displayName} to group`}
                    onAction={(extension) =>
                        (selectedIds = [
                            ...selectedIds,
                            extension.id.toLowerCase(),
                        ])}
                />
            {:else if !data.loading && !data.error}
                <p class="text-muted-foreground py-2 text-sm">
                    {search.trim()
                        ? "No matching extensions."
                        : "No extensions left to add."}
                </p>
            {/if}
        </section>
    </fieldset>

    {#if saveError}<p role="alert" class="text-destructive mt-3 text-sm">
            {saveError}
        </p>{/if}
    <div class="mt-4 flex gap-2">
        <Button
            class="flex-1"
            variant="outline"
            onclick={onBack}
            disabled={saving}>Cancel</Button
        >
        <Button
            class="flex-1"
            type="submit"
            disabled={saving || data.loading || !!data.error || !name.trim()}
            >{saving ? "Installing group…" : "Save Group"}</Button
        >
    </div>
</form>
