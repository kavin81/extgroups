<script lang="ts">
    import "./style.css";

    import {
        ExtGroupEdit,
        ExtGroupList,
        Router,
    } from "~/webview/pages/index.svelte";

    let router = new Router();
</script>

<main class="p-4">
    {#if router.page() === "list"}
        <ExtGroupList
            onEdit={(id: string) => router.goTo({ page: "edit", id })}
            onCreate={() => router.goTo({ page: "create" })}
        />
    {:else}
        <ExtGroupEdit
            id={router.current.page === "edit" ? router.current.id : undefined}
            onBack={() => router.goTo({ page: "list" })}
            onSave={() => router.goTo({ page: "list" })}
        />
    {/if}
</main>
