<script lang="ts">
    import type { Component } from "svelte";
    import type { ExtensionMetadata } from "~/shared/extensions/types";
    import * as Avatar from "~/webview/components/ui/avatar";
    import { Button } from "~/webview/components/ui/button";
    import * as Card from "~/webview/components/ui/card";

    let {
        extensions,
        icon: Icon,
        actionLabel,
        onAction,
    }: {
        extensions: ExtensionMetadata[];
        icon?: Component;
        actionLabel?: (extension: ExtensionMetadata) => string;
        onAction?: (extension: ExtensionMetadata) => void;
    } = $props();
</script>

<Card.Root class="py-0">
    <Card.Content class="px-0">
        <div class="flex flex-col gap-2">
            {#each extensions as extension (extension.id)}
                <div
                    class="hover:bg-muted/50 flex items-center justify-between gap-3 px-3 py-1 transition-colors"
                >
                    <div class="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar.Root
                            class={extension.icon
                                ? "shrink-0 rounded-none"
                                : "shrink-0"}
                        >
                            {#if extension.icon}
                                <Avatar.Image
                                    src={extension.icon}
                                    alt=""
                                    class="rounded-none object-contain"
                                />
                            {/if}
                            <Avatar.Fallback
                                class={extension.icon ? "rounded-none" : ""}
                            >
                                {extension.displayName
                                    .slice(0, 2)
                                    .toUpperCase()}
                            </Avatar.Fallback>
                        </Avatar.Root>
                        <div class="flex min-w-0 flex-col">
                            <strong class="truncate text-sm font-medium"
                                >{extension.displayName}</strong
                            >
                            <span
                                class="text-muted-foreground truncate text-xs"
                                title={extension.description}
                                >{extension.description}</span
                            >
                        </div>
                    </div>
                    {#if Icon && onAction && actionLabel}
                        <Button
                            variant="ghost"
                            size="icon"
                            class="shrink-0"
                            aria-label={actionLabel(extension)}
                            onclick={() => onAction?.(extension)}
                        >
                            <Icon />
                        </Button>
                    {/if}
                </div>
            {/each}
        </div>
    </Card.Content>
</Card.Root>
