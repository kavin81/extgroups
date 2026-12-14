<script lang="ts">
    import Icon, { addCollection } from "@iconify/svelte";
    import { SearchIcon, ChevronDownIcon } from "@lucide/svelte/icons";
    import { IsInViewport } from "runed";
    import * as Popover from "~/webview/components/ui/popover";
    import * as InputGroup from "~/webview/components/ui/input-group";
    import { Button } from "~/webview/components/ui/button";

    interface Props {
        collections: Parameters<typeof addCollection>[0][];
        defaultIcon: string;
        pageSize?: number;
        value?: string;
    }

    let {
        collections,
        defaultIcon,
        pageSize = 120,
        value = $bindable(defaultIcon),
    }: Props = $props();

    let open = $state(false);
    let search = $state("");
    let container = $state<HTMLDivElement>();
    let sentinel = $state<HTMLDivElement>();

    const viewport = new IsInViewport(() => sentinel);

    $effect.pre(() => collections.forEach((c) => addCollection(c)));

    const icons = $derived(
        collections.flatMap((c) =>
            Object.keys(c.icons).map((name) => `${c.prefix}:${name}`),
        ),
    );

    const filteredIcons = $derived(
        icons.filter((icon) => icon.includes(search.trim().toLowerCase())),
    );

    let limit = $derived.by(() => {
        void [search, collections];
        container?.scrollTo({ top: 0 });
        return pageSize;
    });

    $effect(() => {
        if (open && viewport.current) limit += pageSize;
    });
</script>

<Popover.Root bind:open>
    <Popover.Trigger>
        {#snippet child({ props })}
            <Button
                {...props}
                variant="outline"
                aria-label="Select icon"
                class="h-8 gap-1.5 pr-2 pl-2.5"
            >
                <Icon icon={value} class="size-4" />
                <ChevronDownIcon class="text-muted-foreground" size="3.5" />
            </Button>
        {/snippet}
    </Popover.Trigger>

    <Popover.Content align="start" class="w-72 space-y-2 p-2">
        <InputGroup.Root>
            <InputGroup.Input
                placeholder="Search icons..."
                aria-label="Search icons"
                bind:value={search}
            />

            <InputGroup.Addon align="inline-start">
                <SearchIcon size="4" />
            </InputGroup.Addon>
        </InputGroup.Root>

        <div
            bind:this={container}
            class="scrollbar-thumb-border grid max-h-60 scrollbar-thin scrollbar-track-transparent grid-cols-6 gap-1 overflow-y-auto p-1"
        >
            {#each filteredIcons.slice(0, limit) as icon (icon)}
                <button
                    type="button"
                    title={icon}
                    aria-label={icon}
                    aria-pressed={value === icon}
                    onclick={() => {
                        value = icon;
                        open = false;
                    }}
                    class={[
                        "hover:bg-accent flex aspect-square items-center justify-center rounded-md border border-transparent transition-colors",
                        {
                            "border-primary bg-accent": value === icon,
                        },
                    ]}
                >
                    <Icon {icon} class="size-5" />
                </button>
            {:else}
                <p
                    class="text-muted-foreground col-span-full py-6 text-center text-sm"
                >
                    No icons found.
                </p>
            {/each}

            {#if limit < filteredIcons.length}
                <div bind:this={sentinel} class="col-span-full h-px"></div>
            {/if}
        </div>
    </Popover.Content>
</Popover.Root>
