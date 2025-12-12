<!-- src/routes/dashboard/warehouses/[id]/+page.svelte -->
<script lang="ts">
    import { onMount } from 'svelte';
    import { page } from '$app/state';
    import { WarehouseAPI } from '$lib/api/warehouse.api';
    import {
        Building2,
        MapPin,
        Thermometer,
        Package,
        Layers,
        Grid3x3,
        Edit,
        Trash2,
        AlertCircle,
        ArrowLeft
    } from '@lucide/svelte';

    let warehouse = $state(null);
    let stats = $state(null);
    let loading = $state(true);
    let error = $state<string | null>(null);

    const warehouseId = $derived(page.params.id);

    async function loadData() {
        loading = true;
        error = null;

        try {
            [warehouse, stats] = await Promise.all([
                WarehouseAPI.getWarehouse(warehouseId),
                WarehouseAPI.getWarehouseStats(warehouseId)
            ]);
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load warehouse data';
        } finally {
            loading = false;
        }
    }

    onMount(() => {
        loadData();
    });

    async function handleDelete() {
        if (!confirm('Are you sure you want to delete this warehouse? This action cannot be undone.')) return;

        try {
            await WarehouseAPI.deleteWarehouse(warehouseId);
            window.location.href = '/dashboard/warehouses';
        } catch (err) {
            alert('Failed to delete warehouse');
        }
    }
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
                <h1 class="text-2xl font-bold text-gray-900">{warehouse?.name}</h1>
            </div>
            <p class="text-gray-600">Warehouse details and management</p>
        </div>
        <div class="flex space-x-3">
            <a
                href={`/dashboard/warehouses/${warehouseId}/edit`}
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                <Edit class="w-5 h-5 mr-2" />
                Edit
            </a>
            <button
                on:click={handleDelete}
                class="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
                <Trash2 class="w-5 h-5 mr-2" />
                Delete
            </button>
        </div>
    </div>

    {#if loading}
        <!-- Loading State -->
        <div class="bg-white rounded-lg shadow p-8 text-center">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p class="mt-2 text-gray-600">Loading warehouse details...</p>
        </div>
    {:else if error}
        <!-- Error State -->
        <div class="bg-red-50 border border-red-200 rounded-lg p-6">
            <div class="flex items-center">
                <AlertCircle class="w-6 h-6 text-red-600 mr-3" />
                <div>
                    <h3 class="text-lg font-medium text-red-800">Error Loading Warehouse</h3>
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
    {:else if warehouse}
        <!-- Warehouse Details -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left Column -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Basic Info Card -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p class="text-sm text-gray-500">Warehouse Code</p>
                            <p class="text-lg font-semibold text-gray-900">{warehouse.code}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-500">Type</p>
                            <p class="text-lg font-semibold text-gray-900 capitalize">{warehouse.type}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-500">Status</p>
                            <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                                warehouse.is_active
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {warehouse.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                        {#if warehouse.temperature_zone}
                            <div>
                                <p class="text-sm text-gray-500">Temperature Zone</p>
                                <p class="text-lg font-semibold text-gray-900">{warehouse.temperature_zone}</p>
                            </div>
                        {/if}
                    </div>
                </div>

                <!-- Location Card -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Location</h3>
                    <div class="space-y-4">
                        <div class="flex items-center">
                            <MapPin class="w-5 h-5 text-gray-400 mr-3" />
                            <div>
                                <p class="font-medium text-gray-900">{warehouse.location?.name}</p>
                                <p class="text-sm text-gray-500">
                                    {warehouse.location?.address}, {warehouse.location?.city}, {warehouse.location?.country}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Column -->
            <div class="space-y-6">
                <!-- Stats Card -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Statistics</h3>
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <Grid3x3 class="w-5 h-5 text-blue-500 mr-3" />
                                <div>
                                    <p class="text-sm text-gray-500">Storage Zones</p>
                                    <p class="text-2xl font-bold text-gray-900">{stats?.totalZones || 0}</p>
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <Layers class="w-5 h-5 text-green-500 mr-3" />
                                <div>
                                    <p class="text-sm text-gray-500">Storage Bins</p>
                                    <p class="text-2xl font-bold text-gray-900">{stats?.totalBins || 0}</p>
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <Package class="w-5 h-5 text-purple-500 mr-3" />
                                <div>
                                    <p class="text-sm text-gray-500">Total Items</p>
                                    <p class="text-2xl font-bold text-gray-900">{stats?.totalItems || 0}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                    <div class="space-y-3">
                        <a
                            href={`/dashboard/warehouses/${warehouseId}/zones`}
                            class="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <Grid3x3 class="w-5 h-5 mr-2" />
                            Manage Zones
                        </a>
                        <a
                            href={`/dashboard/warehouses/${warehouseId}/zones/new`}
                            class="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            <Layers class="w-5 h-5 mr-2" />
                            Add Zone
                        </a>
                    </div>
                </div>
            </div>
        </div>
    {/if}
</div>