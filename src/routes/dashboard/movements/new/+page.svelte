<script lang="ts">
    import { goto } from '$app/navigation';
    import MovementForm from '$lib/components/stock/MovementForm.svelte';
    import type { InventoryMovement } from '$lib/types/stock';

    function handleSave(movement: InventoryMovement) {
        goto('/stock/movements');
    }

    function handleCancel() {
        goto('/stock/movements');
    }
</script>

<div class="py-6">
    <div class="max-w-4xl mx-auto">
        <div class="mb-6">
            <h1 class="text-2xl font-bold text-gray-900">Record Stock Movement</h1>
            <p class="text-gray-600">Track inventory changes and adjustments</p>
        </div>

        <MovementForm
            onSave={handleSave}
            onCancel={handleCancel}
        />
    </div>
</div>