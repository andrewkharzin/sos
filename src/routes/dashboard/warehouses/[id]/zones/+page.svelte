<!-- src/routes/dashboard/warehouses/[id]/zones/+page.svelte -->
<script lang="ts">
    import { onMount } from 'svelte';
    import { page } from '$app/state';
    import { WarehouseAPI } from '$lib/api/warehouse.api';
    import {
        Grid3x3,
        Plus,
        Search,
        ArrowLeft,
        AlertCircle,
        Building2
    } from '@lucide/svelte';

    let zones = $state([]);
    let warehouse = $state(null);
    let loading = $state(true);
    let error = $state<string | null>(null);
    let searchQuery = $state('');

    const warehouseId = $derived(page.params.id);

    async function loadData() {
        loading = true;
        error = null;

        try {
            [warehouse, zones] = await Promise.all([
                WarehouseAPI.getWarehouse(warehouseId),
                WarehouseAPI.getStorageZones(warehouseId)
            ]);
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load data';
        } finally {
            loading = false;
        }
    }

    onMount(() => {
        loadData();
    });

    const filteredZones = $derived(
        zones.filter(zone =>
            zone.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            zone.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
            zone.zone_type?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    function getZoneTypeColor(type: string) {
        const colors = {
            'bulk': 'bg-blue-100 text-blue-800',
            'rack': 'bg-green-100 text-green-800',
            'shelf': 'bg-yellow-100 text-yellow-800',
            'bin': 'bg-purple-100 text-purple-800',
            'cold': 'bg-teal-100 text-teal-800',
            'hazardous': 'bg-red-100 text-red-800'
        };
        return colors[type] || 'bg-gray-100 text-gray-800';
    }
</script>

<div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <div class="flex items-center space-x-2 mb-2">
                <a
                    href={`/dashboard/warehouses/${warehouseId}`}
                    class="text-gray-500 hover:text-gray-700"
                >
                    <ArrowLeft class="w-5 h-5" />
                </a>
                <Building2 class="w-5 h-5 text-gray-500" />
                <h1 class="text-2xl font-bold text-gray-900">
                    {warehouse?.name} - Storage Zones
                </h1>
            </div>
            <p class="text-gray-600">Manage storage zones in this warehouse</p>
        </div>
        <div class="flex space-x-3">
            <a
                href={`/dashboard/warehouses/${warehouseId}/zones/new`}
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                <Plus class="w-5 h-5 mr-2" />
                Add Zone
            </a>
        </div>
    </div>

    <!-- Search & Filter -->
    <div class="bg-white rounded-lg shadow p-4">
        <div class="flex items-center space-x-4">
            <div class="flex-1">
                <div class="relative">
                    <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        bind:value={searchQuery}
                        placeholder="Search zones..."
                        class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>
        </div>
    </div>

    <!-- Content -->
    {#if loading}
        <!-- Loading State -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            {#each Array.from({ length: 4 })}
                <div class="bg-white rounded-lg shadow p-6 animate-pulse">
                    <div class="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                    <div class="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div class="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
                    <div class="h-10 bg-gray-200 rounded"></div>
                </div>
            {/each}
        </div>
    {:else if error}
        <!-- Error State -->
        <div class="bg-red-50 border border-red-200 rounded-lg p-6">
            <div class="flex items-center">
                <AlertCircle class="w-6 h-6 text-red-600 mr-3" />
                <div>
                    <h3 class="text-lg font-medium text-red-800">Error Loading Zones</h3>
                    <p class="text-red-700 mt-1">{error}</p>
                </div>
            </div>
            <button
                on:click={loadData}
                class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                Try Again
            </button>
        </div>
    {:else if filteredZones.length === 0}
        <!-- Empty State -->
        <div class="bg-white rounded-lg shadow p-12 text-center">
            <Grid3x3 class="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 class="text-lg font-medium text-gray-900 mb-2">No Storage Zones Found</h3>
            <p class="text-gray-600 mb-6">Create your first storage zone to organize storage bins</p>
            <a
                href={`/dashboard/warehouses/${warehouseId}/zones/new`}
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                <Plus class="w-5 h-5 mr-2" />
                Create Zone
            </a>
        </div>
    {:else}
        <!-- Zones Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each filteredZones as zone}
                <div class="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                    <div class="p-6">
                        <!-- Header -->
                        <div class="flex items-start justify-between mb-4">
                            <div>
                                <div class="flex items-center space-x-2 mb-2">
                                    <Grid3x3 class="w-5 h-5 text-gray-500" />
                                    <span class="text-sm font-medium text-gray-900">{zone.code}</span>
                                    <span class={`px-2 py-1 text-xs font-medium rounded-full ${getZoneTypeColor(zone.zone_type)}`}>
                                        {zone.zone_type}
                                    </span>
                                </div>
                                <h3 class="text-lg font-semibold text-gray-900">{zone.name}</h3>
                            </div>
                        </div>

                        <!-- Details -->
                        <div class="space-y-3 mb-6">
                            <div>
                                <p class="text-xs text-gray-500">Sort Order</p>
                                <p class="text-sm font-medium text-gray-900">{zone.sort_order}</p>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div class="flex items-center justify-between border-t border-gray-200 pt-4">
                            <a
                                href={`/dashboard/zones/${zone.id}/bins`}
                                class="text-sm font-medium text-blue-600 hover:text-blue-900"
                            >
                                View Bins →
                            </a>
                        </div>
                    </div>
                </div>
            {/each}
        </div>
    {/if}
</div>