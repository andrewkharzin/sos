<!-- src/lib/components/warehouse/StorageZonesList.svelte -->
<script lang="ts">
    import { onMount } from 'svelte';
    import { WarehouseAPI } from '$lib/api/warehouse.api';
    import { ZoneCard } from './ZoneCard.svelte';
    import {
        Layers,
        Plus,
        Search,
        Filter,
        ArrowLeft,
        Building2,
        AlertCircle
    } from '@lucide/svelte';

    const { warehouseId } = $props<{ warehouseId: string }>();

    let zones = $state([]);
    let warehouse = $state(null);
    let loading = $state(true);
    let error = $state<string | null>(null);
    let searchQuery = $state('');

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
</script>

<div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <div class="flex items-center space-x-2 mb-2">
                <a
                    href="/dashboard/warehouses"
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

    <!-- Warehouse Info Card -->
    {#if warehouse}
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div class="flex items-center justify-between">
                <div>
                    <h3 class="font-medium text-blue-900">{warehouse.code} - {warehouse.name}</h3>
                    <p class="text-sm text-blue-700">
                        {warehouse.location?.city}, {warehouse.location?.country}
                    </p>
                </div>
                <span class="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                    {warehouse.type}
                </span>
            </div>
        </div>
    {/if}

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
            <button class="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Filter class="w-5 h-5 text-gray-600" />
            </button>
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
                class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
                Try Again
            </button>
        </div>
    {:else if filteredZones.length === 0}
        <!-- Empty State -->
        <div class="bg-white rounded-lg shadow p-12 text-center">
            <Layers class="w-16 h-16 text-gray-400 mx-auto mb-4" />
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
                <ZoneCard {zone} on:delete={loadData} />
            {/each}
        </div>
    {/if}
</div>