<script lang="ts">
    import { goto } from '$app/navigation';
    import BatchForm from '$lib/components/stock/BatchForm.svelte';
    import type { ItemBatch } from '$lib/types/stock';

    function handleSave(batch: ItemBatch) {
        goto(`/stock/batches/${batch.id}`);
    }

    function handleCancel() {
        goto('/stock/batches');
    }
</script>

<div class="py-6">
    <div class="max-w-4xl mx-auto">
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Create New Batch</h1>
            <p class="text-gray-600">Add a new batch of items to inventory</p>
        </div>

        <BatchForm
            onSave={handleSave}
            onCancel={handleCancel}
        />
    </div>
</div>