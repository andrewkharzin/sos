<script lang="ts">
    import { onMount } from 'svelte';
    import { StockAPI } from '$lib/api/stock.api';
    import { ItemsAPI } from '$lib/api/items.api';
    import { COUNT_STATUSES } from '$lib/types/stock';
    import type { Tables, TablesInsert } from '$lib/types/database.types';

    // Use $props() instead of export let
    const {
        countId = null,
        onSave = () => {},
        onCancel = () => {}
    } = $props<{
        countId?: string | null;
        onSave?: (count: Tables<'inventory_counts'>) => void;
        onCancel?: () => void;
    }>();

    let formData = $state<TablesInsert<'inventory_counts'>>({
        location_id: null,
        count_date: new Date().toISOString().split('T')[0],
        status: 'draft',
        notes: '',
        user_id: ''
    } as any);

    let loading = $state(false);
    let saving = $state(false);
    let error = $state<string | null>(null);
    let locations = $state<Tables<'locations'>[]>([]);

    onMount(async () => {
        loading = true;
        try {
            locations = await ItemsAPI.getLocations();
            formData.user_id = 'current-user-id';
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
            let savedCount: Tables<'inventory_counts'>;

            if (countId) {
                savedCount = await StockAPI.updateCount(countId, formData);
            } else {
                savedCount = await StockAPI.createCount(formData);
            }

            onSave(savedCount);
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to save count';
        } finally {
            saving = false;
        }
    }

    function handleChange(field: keyof typeof formData, value: any) {
        formData = { ...formData, [field]: value };
    }
</script>

<form on:submit={handleSubmit} class="space-y-6">
    <!-- Form content for inventory counts -->
    <div class="text-center py-8">
        <p class="text-gray-600">Count form implementation needed</p>
    </div>
</form>