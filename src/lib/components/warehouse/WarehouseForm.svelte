<!-- src/lib/components/warehouse/WarehouseForm.svelte -->
<script lang="ts">
    import { onMount } from 'svelte';
    import { WarehouseAPI } from '$lib/api/warehouse.api';
    import { ItemsAPI } from '$lib/api/items.api';
    import type { TablesInsert } from '$lib/types/database.types';
    import { WAREHOUSE_TYPES } from '$lib/types/warehouse.types';
    import {
        Building2,
        MapPin,
        Tag,
        Thermometer,
        Save,
        X,
        AlertCircle,
        Check
    } from '@lucide/svelte';

    const {
        warehouseId = null,
        onSave = () => {},
        onCancel = () => {}
    } = $props<{
        warehouseId?: string | null;
        onSave?: (warehouse: any) => void;
        onCancel?: () => void;
    }>();

    let formData = $state<TablesInsert<'warehouses'>>({
        location_id: '',
        code: '',
        name: '',
        type: 'main',
        manager_id: null,
        capacity_volume: null,
        capacity_weight: null,
        temperature_zone: '',
        is_active: true
    });

    let locations = $state([]);
    let loading = $state(false);
    let saving = $state(false);
    let error = $state<string | null>(null);

    onMount(async () => {
        if (warehouseId) {
            await loadWarehouse();
        }
        await loadLocations();
    });

    async function loadWarehouse() {
        loading = true;
        try {
            const warehouse = await WarehouseAPI.getWarehouse(warehouseId!);
            formData = { ...formData, ...warehouse };
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load warehouse';
        } finally {
            loading = false;
        }
    }

    async function loadLocations() {
        try {
            locations = await ItemsAPI.getLocations();
        } catch (err) {
            console.error('Failed to load locations:', err);
        }
    }

    async function handleSubmit(e: Event) {
        e.preventDefault();
        saving = true;
        error = null;

        try {
            let savedWarehouse;

            if (warehouseId) {
                savedWarehouse = await WarehouseAPI.updateWarehouse(warehouseId, formData);
            } else {
                savedWarehouse = await WarehouseAPI.createWarehouse(formData);
            }

            onSave(savedWarehouse);
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to save warehouse';
        } finally {
            saving = false;
        }
    }

    function handleChange(field: keyof typeof formData, value: any) {
        formData = { ...formData, [field]: value };
    }

    function generateCode() {
        if (!formData.name || formData.code) return;

        const prefix = formData.name
            .toUpperCase()
            .replace(/[^A-Z]/g, '')
            .substring(0, 3);

        const random = Math.floor(Math.random() * 1000)
            .toString()
            .padStart(3, '0');

        handleChange('code', `${prefix}${random}`);
    }
</script>

<form on:submit={handleSubmit} class="space-y-6">
    {#if loading}
        <div class="text-center py-8">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p class="mt-2 text-gray-600">Loading...</p>
        </div>
    {:else}
        <!-- Header -->
        <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold text-gray-900">
                {warehouseId ? 'Edit Warehouse' : 'New Warehouse'}
            </h2>
            <div class="flex space-x-3">
                <button
                    type="button"
                    on:click={onCancel}
                    class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                    <X class="w-5 h-5 mr-2 inline" />
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={saving}
                    class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    <Save class="w-5 h-5 mr-2 inline" />
                    {saving ? 'Saving...' : 'Save Warehouse'}
                </button>
            </div>
        </div>

        {#if error}
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                <div class="flex items-center">
                    <AlertCircle class="w-5 h-5 text-red-600 mr-2" />
                    <p class="text-red-700">{error}</p>
                </div>
            </div>
        {/if}

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Basic Information -->
            <div class="space-y-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <Building2 class="w-4 h-4 inline mr-1" />
                        Warehouse Name
                    </label>
                    <input
                        type="text"
                        bind:value={formData.name}
                        on:input={(e) => handleChange('name', e.target.value)}
                        on:blur={generateCode}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter warehouse name"
                        required
                    />
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <Tag class="w-4 h-4 inline mr-1" />
                        Warehouse Code
                    </label>
                    <input
                        type="text"
                        bind:value={formData.code}
                        on:input={(e) => handleChange('code', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="WH001"
                        pattern="^[A-Z0-9]{2,10}$"
                        title="2-10 uppercase letters and numbers"
                        required
                    />
                    <p class="mt-1 text-xs text-gray-500">
                        Must be 2-10 uppercase letters and numbers
                    </p>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        Warehouse Type
                    </label>
                    <select
                        bind:value={formData.type}
                        on:change={(e) => handleChange('type', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                        {#each WAREHOUSE_TYPES as type}
                            <option value={type.value}>{type.label}</option>
                        {/each}
                    </select>
                </div>
            </div>

            <!-- Location & Details -->
            <div class="space-y-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin class="w-4 h-4 inline mr-1" />
                        Location
                    </label>
                    <select
                        bind:value={formData.location_id}
                        on:change={(e) => handleChange('location_id', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    >
                        <option value="">Select a location</option>
                        {#each locations as location}
                            <option value={location.id}>
                                {location.name} - {location.city}
                            </option>
                        {/each}
                    </select>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <Thermometer class="w-4 h-4 inline mr-1" />
                        Temperature Zone
                    </label>
                    <input
                        type="text"
                        bind:value={formData.temperature_zone}
                        on:input={(e) => handleChange('temperature_zone', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Ambient, Cold, Frozen"
                    />
                </div>

                <!-- Capacity -->
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Volume Capacity (m³)
                        </label>
                        <input
                            type="number"
                            bind:value={formData.capacity_volume}
                            on:input={(e) => handleChange('capacity_volume', parseFloat(e.target.value) || null)}
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                        />
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            Weight Capacity (kg)
                        </label>
                        <input
                            type="number"
                            bind:value={formData.capacity_weight}
                            on:input={(e) => handleChange('capacity_weight', parseFloat(e.target.value) || null)}
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                        />
                    </div>
                </div>

                <!-- Status -->
                <div>
                    <label class="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            bind:checked={formData.is_active}
                            on:change={(e) => handleChange('is_active', e.target.checked)}
                            class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span class="text-sm font-medium text-gray-700">
                            Active Warehouse
                        </span>
                    </label>
                    <p class="mt-1 text-xs text-gray-500">
                        Inactive warehouses won't be available for new stock placements
                    </p>
                </div>
            </div>
        </div>
    {/if}
</form>