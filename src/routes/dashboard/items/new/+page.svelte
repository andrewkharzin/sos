<script lang="ts">
    import { goto } from '$app/navigation';
    import ItemForm from '$lib/components/items/ItemForm.svelte';
    import type { Tables } from '$lib/types/database.types';

    function handleSave(item: Tables<'items'>) {
        goto(`/dashboard/items/${item.id}`);
    }

    function handleCancel() {
        goto('/dashboard/items');
    }
</script>

<div class="py-6">
    <div class="max-w-4xl mx-auto">
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Add New Item</h1>
            <p class="text-gray-600">Create a new inventory item</p>
        </div>

        <ItemForm
            onSave={handleSave}
            onCancel={handleCancel}
        />
    </div>
</div>
