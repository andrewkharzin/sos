<!-- src/lib/components/warehouse/WarehouseCard.svelte -->
<script lang="ts">
    import type { Tables } from '$lib/types/database.types';
    import {
        MapPin,
        Building2,
        Layers,
        Package,
        Thermometer,
        MoreVertical,
        Edit,
        Trash2,
        AlertCircle
    } from '@lucide/svelte';

    const { warehouse } = $props<{
        warehouse: Tables<'warehouses'> & {
            location: Tables<'locations'>;
        };
    }>();

    let showActions = $state(false);
    let deleting = $state(false);

    function getWarehouseTypeColor(type: string) {
        const colors = {
            'main': 'bg-blue-100 text-blue-800',
            'reserve': 'bg-green-100 text-green-800',
            'retail': 'bg-purple-100 text-purple-800',
            'wholesale': 'bg-orange-100 text-orange-800'
        };
        return colors[type] || 'bg-gray-100 text-gray-800';
    }

    async function handleDelete() {
        if (!confirm('Are you sure you want to delete this warehouse?')) return;

        deleting = true;
        try {
            // Delete logic here
            await WarehouseAPI.deleteWarehouse(warehouse.id);
            // Emit event or reload
        } catch (error) {
            alert('Failed to delete warehouse');
        } finally {
            deleting = false;
            showActions = false;
        }
    }
</script>

<div class="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
    <div class="p-6">
        <!-- Header -->
        <div class="flex items-start justify-between mb-4">
            <div>
                <div class="flex items-center space-x-2 mb-2">
                    <Building2 class="w-5 h-5 text-gray-500" />
                    <span class="text-sm font-medium text-gray-900">{warehouse.code}</span>
                    <span class={`px-2 py-1 text-xs font-medium rounded-full ${getWarehouseTypeColor(warehouse.type)}`}>
                        {warehouse.type}
                    </span>
                </div>
                <h3 class="text-lg font-semibold text-gray-900">{warehouse.name}</h3>
            </div>

            <!-- Actions Dropdown -->
            <div class="relative">
                <button
                    on:click={() => showActions = !showActions}
                    class="p-1 hover:bg-gray-100 rounded-lg"
                >
                    <MoreVertical class="w-5 h-5 text-gray-500" />
                </button>

                {#if showActions}
                    <div class="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                        <a
                            href={`/dashboard/warehouses/${warehouse.id}`}
                            class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        >
                            <Edit class="w-4 h-4 mr-2" />
                            Edit
                        </a>
                        <a
                            href={`/dashboard/warehouses/${warehouse.id}/zones`}
                            class="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        >
                            <Layers class="w-4 h-4 mr-2" />
                            View Zones
                        </a>
                        <button
                            on:click={handleDelete}
                            disabled={deleting}
                            class="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            <Trash2 class="w-4 h-4 mr-2" />
                            {deleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>
                {/if}
            </div>
        </div>

        <!-- Location -->
        <div class="flex items-center text-gray-600 mb-4">
            <MapPin class="w-4 h-4 mr-2" />
            <span class="text-sm">
                {warehouse.location?.city}, {warehouse.location?.country}
            </span>
        </div>

        <!-- Temperature Zone -->
        {#if warehouse.temperature_zone}
            <div class="flex items-center text-gray-600 mb-4">
                <Thermometer class="w-4 h-4 mr-2" />
                <span class="text-sm">{warehouse.temperature_zone}</span>
            </div>
        {/if}

        <!-- Status -->
        <div class="mb-6">
            <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                warehouse.is_active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
            }`}>
                {warehouse.is_active ? 'Active' : 'Inactive'}
            </span>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between border-t border-gray-200 pt-4">
            <a
                href={`/dashboard/warehouses/${warehouse.id}/zones`}
                class="text-sm font-medium text-blue-600 hover:text-blue-900"
            >
                Manage Zones →
            </a>
            <div class="flex items-center space-x-4">
                <div class="text-xs text-gray-500">
                    <Package class="w-4 h-4 inline mr-1" />
                    {/* Items count would go here */}
                </div>
            </div>
        </div>
    </div>
</div>