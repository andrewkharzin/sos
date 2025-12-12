<!-- src/routes/dashboard/warehouses/+page.svelte -->
<script lang="ts">
    import { onMount } from 'svelte';
    import { WarehouseAPI } from '$lib/api/warehouse.api';
    import {
        Building2,
        Plus,
        Search,
        Filter,
        AlertCircle,
        MapPin,
        Thermometer,
        Package
    } from '@lucide/svelte';

    let warehouses = $state([]);
    let loading = $state(true);
    let error = $state<string | null>(null);
    let searchQuery = $state('');

    async function loadWarehouses() {
        loading = true;
        error = null;

        try {
            warehouses = await WarehouseAPI.getWarehouses();
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load warehouses';
        } finally {
            loading = false;
        }
    }

    onMount(() => {
        loadWarehouses();
    });

    const filteredWarehouses = $derived(
        warehouses.filter(warehouse =>
            warehouse.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            warehouse.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
            warehouse.location?.city?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    function getWarehouseTypeColor(type: string) {
        const colors = {
            'main': 'bg-blue-100 text-blue-800',
            'reserve': 'bg-green-100 text-green-800',
            'retail': 'bg-purple-100 text-purple-800',
            'wholesale': 'bg-orange-100 text-orange-800'
        };
        return colors[type] || 'bg-gray-100 text-gray-800';
    }
</script>

<div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">Warehouses</h1>
            <p class="text-gray-600">Manage your storage locations and facilities</p>
        </div>
        <div class="flex space-x-3">
            <a
                href="/dashboard/warehouses/new"
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
                <Plus class="w-5 h-5 mr-2" />
                Add Warehouse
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
                        placeholder="Search warehouses..."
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
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each Array.from({ length: 3 })}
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
                    <h3 class="text-lg font-medium text-red-800">Error Loading Warehouses</h3>
                    <p class="text-red-700 mt-1">{error}</p>
                </div>
            </div>
            <button
                on:click={loadWarehouses}
                class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                Try Again
            </button>
        </div>
    {:else if filteredWarehouses.length === 0}
        <!-- Empty State -->
        <div class="bg-white rounded-lg shadow p-12 text-center">
            <Building2 class="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 class="text-lg font-medium text-gray-900 mb-2">No Warehouses Found</h3>
            <p class="text-gray-600 mb-6">Get started by creating your first warehouse</p>
            <a
                href="/dashboard/warehouses/new"
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                <Plus class="w-5 h-5 mr-2" />
                Create Warehouse
            </a>
        </div>
    {:else}
        <!-- Warehouses Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each filteredWarehouses as warehouse}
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
                                href={`/dashboard/warehouses/${warehouse.id}`}
                                class="text-sm font-medium text-blue-600 hover:text-blue-900"
                            >
                                View Details →
                            </a>
                            <div class="flex items-center space-x-4">
                                <div class="text-xs text-gray-500 flex items-center">
                                    <Package class="w-4 h-4 mr-1" />
                                    <span>0 items</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            {/each}
        </div>
    {/if}
</div>