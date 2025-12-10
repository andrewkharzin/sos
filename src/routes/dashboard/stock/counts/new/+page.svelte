<script lang="ts">
    import { goto } from '$app/navigation';
    import CountForm from '$lib/components/stock/CountForm.svelte';
    import type { InventoryCount } from '$lib/types/stock';

    function handleSave(count: InventoryCount) {
        goto(`/stock/counts/${count.id}`);
    }

    function handleCancel() {
        goto('/stock/counts');
    }
</script>

<div class="py-6">
    <div class="max-w-4xl mx-auto">
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Create Inventory Count</h1>
            <p class="text-gray-600">Start a new physical inventory count</p>
        </div>

        <CountForm
            onSave={handleSave}
            onCancel={handleCancel}
        />
    </div>
</div>