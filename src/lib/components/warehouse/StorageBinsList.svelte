<!-- src/lib/components/warehouse/StorageBinsList.svelte -->
<script lang="ts">
    import { onMount } from 'svelte';
    import { WarehouseAPI } from '$lib/api/warehouse.api';
    import { BinCard } from './BinCard.svelte';
    import {
        Package,
        Plus,
        Search,
        Filter,
        ArrowLeft,
        Layers,
        AlertCircle,
        Grid3x3
    } from '@lucide/svelte';

    const { zoneId } = $props<{ zoneId: string }>();

    let bins = $state([]);
    let zone = $state(null);
    let loading = $state(true);
    let error = $state<string | null>(null);
    let searchQuery = $state('');
    let viewMode = $state<'grid' | 'map'>('grid');

    async function loadData() {
        loading = true;
        error = null;

        try {
            [zone, bins] = await Promise.all([
                WarehouseAPI.getStorageZone(zoneId),
                WarehouseAPI.getStorageBins(zoneId)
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

    const filteredBins = $derived(
        bins.filter(bin =>
            bin.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
            bin.name?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
            bin.bin_type?.toLowerCase()?.includes(searchQuery.toLowerCase())
        )
    );
</script>

<div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <div class="flex items-center space-x-2 mb-2">
                <a
                    href={`/dashboard/warehouses/${zone?.warehouse_id}/zones`}
                    class="text-gray-500 hover:text-gray-700"
                >
                    <ArrowLeft class="w-5 h-5" />
                </a>
                <Layers class="w-5 h-5 text-gray-500" />
                <h1 class="text-2xl font-bold text-gray-900">
                    {zone?.name} - Storage Bins
                </h1>
            </div>
            <p class="text-gray-600">Manage storage bins in this zone</p>
        </div>
        <div class="flex space-x-3">
            <div class="flex border border-gray-300 rounded-lg">
                <button
                    class={`px-3 py-2 ${viewMode === 'grid' ? 'bg-gray-100' : ''}`}
                    on:click={() => viewMode = 'grid'}
                >
                    <Grid3x3 class="w-5 h-5 text-gray-600" />
                </button>
                <button
                    class={`px-3 py-2 ${viewMode === 'map' ? 'bg-gray-100' : ''}`}
                    on:click={() => viewMode = 'map'}
                >
                    <Layers class="w-5 h-5 text-gray-600" />
                </button>
            </div>
            <a
                href={`/dashboard/zones/${zoneId}/bins/new`}
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                <Plus class="w-5 h-5 mr-2" />
                Add Bin
            </a>
        </div>
    </div>

    <!-- Zone Info Card -->
    {#if zone}
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
            <div class="flex items-center justify-between">
                <div>
                    <h3 class="font-medium text-green-900">{zone.code} - {zone.name}</h3>
                    <p class="text-sm text-green-700">
                        {zone.warehouse?.name} • {zone.zone_type}
                    </p>
                </div>
                <span class="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                    {zones.length} bins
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
                        placeholder="Search bins..."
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
            {#each Array.from({ length: 6 })}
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
                    <h3 class="text-lg font-medium text-red-800">Error Loading Bins</h3>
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
    {:else if filteredBins.length === 0}
        <!-- Empty State -->
        <div class="bg-white rounded-lg shadow p-12 text-center">
            <Package class="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 class="text-lg font-medium text-gray-900 mb-2">No Storage Bins Found</h3>
            <p class="text-gray-600 mb-6">Create your first storage bin to place stock items</p>
            <a
                href={`/dashboard/zones/${zoneId}/bins/new`}
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                <Plus class="w-5 h-5 mr-2" />
                Create Bin
            </a>
        </div>
    {:else if viewMode === 'grid'}
        <!-- Bins Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {#each filteredBins as bin}
                <BinCard {bin} on:delete={loadData} />
            {/each}
        </div>
    {:else}
        <!-- Map/Layout View -->
        <div class="bg-white rounded-lg shadow p-6">
            <div class="grid grid-cols-10 gap-4">
                {#each Array.from({ length: 100 }) as _, index}
                    {#const bin = bins.find(b =>
                        b.x_coordinate === (index % 10) &&
                        b.y_coordinate === Math.floor(index / 10)
                    )}
                    <div class="aspect-square border border-gray-200 rounded-lg flex items-center justify-center
                        {bin?.is_occupied ? 'bg-blue-100' : 'bg-gray-50'}">
                        {#if bin}
                            <div class="text-center p-2">
                                <Package class="w-4 h-4 mx-auto mb-1 {bin.is_occupied ? 'text-blue-600' : 'text-gray-400'}" />
                                <div class="text-xs font-medium">{bin.code}</div>
                                {#if bin.current_quantity}
                                    <div class="text-xs text-gray-500">{bin.current_quantity}</div>
                                {/if}
                            </div>
                        {:else}
                            <div class="text-gray-300 text-xs">Empty</div>
                        {/if}
                    </div>
                {/each}
            </div>
        </div>
    {/if}
</div>