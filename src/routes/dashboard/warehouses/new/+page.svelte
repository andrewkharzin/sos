<!-- src/routes/dashboard/warehouses/new/+page.svelte -->
<script lang="ts">
    import WarehouseForm from '$lib/components/warehouse/WarehouseForm.svelte';
    import { ArrowLeft } from '@lucide/svelte';

    function handleSave(warehouse: any) {
        // Redirect to warehouse detail page or list
        window.location.href = `/dashboard/warehouses/${warehouse.id}`;
    }

    function handleCancel() {
        window.history.back();
    }
</script>

<div class="max-w-4xl mx-auto">
    <div class="mb-6">
        <a
            href="/dashboard/warehouses"
            class="inline-flex items-center text-gray-600 hover:text-gray-900"
        >
            <ArrowLeft class="w-5 h-5 mr-2" />
            Back to Warehouses
        </a>
    </div>

    <WarehouseForm onSave={handleSave} onCancel={handleCancel} />
</div>