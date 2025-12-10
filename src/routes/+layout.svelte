<script lang="ts">
    import '../app.css';
    import favicon from '$lib/assets/favicon.svg';
    import AppLayout from '$lib/components/layout/AppLayout.svelte';

    let { children } = $props();
</script>

<svelte:head>
    <title>StockFlow Pro | Warehouse Management</title>
    <meta name="description" content="Professional warehouse management dashboard" />
    <link rel="icon" href={favicon} />
</svelte:head>

<AppLayout>
    {@render children()}
</AppLayout>