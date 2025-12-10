<script lang="ts">
    import { onMount } from 'svelte';
    import { StockAPI } from '$lib/api/stock.api';
    import { ItemsAPI } from '$lib/api/items.api';
    import type { Tables, TablesInsert } from '$lib/types/database.types';

    export let batchId: string | null = null;
    export let onSave: (batch: Tables<'item_batches'>) => void = () => {};
    export let onCancel: () => void = () => {};

    let formData = $state<TablesInsert<'item_batches'>>({
        item_id: '',
        batch_number: '',
        quantity_received: 1,
        quantity_reserved: 0,
        quantity_sold: 0,
        purchase_price: null,
        manufacturing_date: null,
        expiration_date: null,
        received_date: new Date().toISOString().split('T')[0],
        supplier_id: null,
        storage_conditions: '',
        notes: ''
    } as any);

    let loading = $state(false);
    let saving = $state(false);
    let error = $state<string | null>(null);
    let items = $state<Tables<'items'>[]>([]);
    let suppliers = $state<Tables<'profiles'>[]>([]);

    onMount(async () => {
        loading = true;
        try {
            // Load items
            const itemsResult = await ItemsAPI.getItems({ limit: 100 });
            items = itemsResult.items;

            // Generate batch number
            if (!batchId) {
                formData.batch_number = `BATCH-${Date.now().toString().slice(-6)}`;
            }
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load data';
        } finally {
            loading = false;
        }
    });

    async function handleSubmit(e: Event) {
        e.preventDefault();
        saving = true;
        error = null;

        try {
            let savedBatch: Tables<'item_batches'>;

            if (batchId) {
                savedBatch = await StockAPI.updateBatch(batchId, formData);
            } else {
                savedBatch = await StockAPI.createBatch(formData);
            }

            onSave(savedBatch);
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to save batch';
        } finally {
            saving = false;
        }
    }

    function handleChange(field: keyof typeof formData, value: any) {
        formData = { ...formData, [field]: value };
    }
</script>

<form on:submit={handleSubmit} class="space-y-6">
    <!-- Form content similar to MovementForm -->
    <!-- Implement form fields for batch data -->
    <div class="text-center py-8">
        <p class="text-gray-600">Batch form implementation needed</p>
    </div>
</form>