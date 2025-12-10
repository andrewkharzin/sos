<script lang="ts">
    import { page } from '$app/state';
    import ItemView from '$lib/components/items/ItemView.svelte';

    $: itemId = page.params.id;
</script>

<div class="py-6">
    <ItemView {itemId} />
</div>