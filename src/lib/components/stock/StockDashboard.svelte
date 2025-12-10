<script lang="ts">
    import { onMount } from 'svelte';
    import { StockAPI } from '$lib/api/stock.api';
    import { MOVEMENT_TYPES, STOCK_LEVELS } from '$lib/types/stock';
    import { formatCurrency } from '$lib/utils/validation';
    import {
        Box,
        TrendingUp,
        TrendingDown,
        AlertTriangle,
        Calendar,
        BarChart3,
        Package,
        Download,
        Upload,
        MoveHorizontal,
        Calculator,
        Ban,
        Clock,
        Users,
        ArrowUp,
        ArrowDown,
        ArrowRight
    } from '@lucide/svelte';

    // State
    let loading = $state(true);
    let error = $state<string | null>(null);

    // Dashboard stats
    let stats = $state({
        totalItems: 0,
        totalValue: 0,
        totalCost: 0,
        lowStockItems: 0,
        outOfStockItems: 0,
        expiredStock: 0,
        profitMargin: '0.00'
    });

    // Recent data
    let recentMovements = $state([]);
    let lowStockItems = $state([]);
    let expiringBatches = $state([]);
    let recentCounts = $state([]);

    // Charts data
    let movementChartData = $state([]);
    let stockLevelChartData = $state([]);

    // Load dashboard data
    async function loadDashboard() {
        loading = true;
        error = null;

        try {
            // Load stats
            stats = await StockAPI.getStockSummary();

            // Load recent movements
            const movements = await StockAPI.getMovements({ limit: 10 });
            recentMovements = movements.movements;

            // Load low stock items
            const lowStock = await StockAPI.getStockReport({ low_stock_only: true });
            lowStockItems = lowStock.slice(0, 5);

            // Load expiring batches
            const batches = await StockAPI.getBatches({ status: 'expired', limit: 5 });
            expiringBatches = batches.batches;

            // Load recent counts
            const counts = await StockAPI.getCounts({ limit: 5 });
            recentCounts = counts.counts;

            // Prepare chart data
            prepareChartData();

        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load dashboard data';
        } finally {
            loading = false;
        }
    }

    // Prepare chart data
    function prepareChartData() {
        // Movement chart - last 7 days
        const today = new Date();
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            return date.toISOString().split('T')[0];
        }).reverse();

        movementChartData = last7Days.map(date => ({
            date,
            incoming: Math.floor(Math.random() * 50), // Replace with actual data
            outgoing: Math.floor(Math.random() * 30),
            adjustments: Math.floor(Math.random() * 10)
        }));

        // Stock level chart
        stockLevelChartData = STOCK_LEVELS.map(level => ({
            level: level.label,
            count: Math.floor(Math.random() * 100), // Replace with actual data
            color: level.color
        }));
    }

    // Format date
    function formatDate(date: string): string {
        return new Date(date).toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: 'short'
        });
    }

    // Format date with time
    function formatDateTime(date: string): string {
        return new Date(date).toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Get movement icon component
    function getMovementIcon(type: string) {
        const movement = MOVEMENT_TYPES.find(m => m.value === type);
        switch (movement?.icon) {
            case 'arrow-down': return Download;
            case 'arrow-up': return Upload;
            case 'arrow-right': return ArrowRight;
            case 'adjust': return MoveHorizontal;
            case 'calculator': return Calculator;
            case 'ban': return Ban;
            case 'clock': return Clock;
            default: return MoveHorizontal;
        }
    }

    // Get movement color
    function getMovementColor(type: string): string {
        const movement = MOVEMENT_TYPES.find(m => m.value === type);
        return movement?.color || 'gray';
    }

    // Initialize
    onMount(() => {
        loadDashboard();
    });
</script>

<div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">Stock Dashboard</h1>
            <p class="text-gray-600">Real-time inventory tracking and analytics</p>
        </div>
        <div class="flex space-x-3">
            <a
                href="/stock/movements/new"
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
                <TrendingUp class="w-5 h-5 mr-2" />
                New Movement
            </a>
            <a
                href="/stock/counts/new"
                class="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
                <BarChart3 class="w-5 h-5 mr-2" />
                Start Count
            </a>
        </div>
    </div>

    {#if loading}
        <!-- Loading State -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            {#each Array.from({ length: 4 })}
                <div class="bg-white rounded-lg shadow p-6 animate-pulse">
                    <div class="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div class="h-8 bg-gray-200 rounded w-3/4"></div>
                </div>
            {/each}
        </div>
    {:else if error}
        <!-- Error State -->
        <div class="bg-red-50 border border-red-200 rounded-lg p-6">
            <div class="flex items-center">
                <AlertTriangle class="w-6 h-6 text-red-600 mr-3" />
                <div>
                    <h3 class="text-lg font-medium text-red-800">Error Loading Dashboard</h3>
                    <p class="text-red-700 mt-1">{error}</p>
                </div>
            </div>
            <button
                on:click={loadDashboard}
                class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
                Try Again
            </button>
        </div>
    {:else}
        <!-- Stats Overview -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <!-- Total Items -->
            <div class="bg-white rounded-lg shadow p-6">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-sm text-gray-600">Total Items</p>
                        <p class="text-3xl font-bold text-gray-900 mt-2">{stats.totalItems.toLocaleString()}</p>
                        <p class="text-sm text-gray-500 mt-1">Across all locations</p>
                    </div>
                    <div class="p-3 bg-blue-100 rounded-lg">
                        <Box class="w-8 h-8 text-blue-600" />
                    </div>
                </div>
            </div>

            <!-- Total Value -->
            <div class="bg-white rounded-lg shadow p-6">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-sm text-gray-600">Total Value</p>
                        <p class="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(stats.totalValue)}</p>
                        <div class="flex items-center mt-1">
                            <TrendingUp class="w-4 h-4 text-green-500 mr-1" />
                            <span class="text-sm text-green-600">{stats.profitMargin}% margin</span>
                        </div>
                    </div>
                    <div class="p-3 bg-green-100 rounded-lg">
                        <TrendingUp class="w-8 h-8 text-green-600" />
                    </div>
                </div>
            </div>

            <!-- Low Stock -->
            <div class="bg-white rounded-lg shadow p-6">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-sm text-gray-600">Low Stock</p>
                        <p class="text-3xl font-bold text-gray-900 mt-2">{stats.lowStockItems}</p>
                        <p class="text-sm text-gray-500 mt-1">Items need reorder</p>
                    </div>
                    <div class="p-3 bg-yellow-100 rounded-lg">
                        <AlertTriangle class="w-8 h-8 text-yellow-600" />
                    </div>
                </div>
            </div>

            <!-- Expiring Stock -->
            <div class="bg-white rounded-lg shadow p-6">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-sm text-gray-600">Expiring Soon</p>
                        <p class="text-3xl font-bold text-gray-900 mt-2">{stats.expiredStock}</p>
                        <p class="text-sm text-gray-500 mt-1">Units to review</p>
                    </div>
                    <div class="p-3 bg-orange-100 rounded-lg">
                        <Calendar class="w-8 h-8 text-orange-600" />
                    </div>
                </div>
            </div>
        </div>

        <!-- Main Content Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left Column -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Recent Movements -->
                <!-- Recent Movements -->
<div class="bg-white rounded-lg shadow">
    <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">Recent Stock Movements</h3>
        <p class="text-sm text-gray-500 mt-1">Latest inventory changes</p>
    </div>
    <div class="divide-y divide-gray-200">
        {#if recentMovements.length === 0}
            <div class="p-6 text-center text-gray-500">
                No recent movements
            </div>
        {:else}
            {#each recentMovements as movement}
                <div class="px-6 py-4 hover:bg-gray-50">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <div class={`w-8 h-8 rounded-full bg-${getMovementColor(movement.movement_type)}-100 flex items-center justify-center mr-3`}>
                                <span class={`text-${getMovementColor(movement.movement_type)}-600 font-bold`}>
                                    {getMovementIcon(movement.movement_type)}
                                </span>
                            </div>
                            <div>
                                <p class="font-medium text-gray-900">
                                    {movement.item?.title || 'Unknown Item'}
                                </p>
                                <p class="text-sm text-gray-500">
                                    {#each MOVEMENT_TYPES as m}
                                        {#if m.value === movement.movement_type}{m.label}{/if}
                                    {/each}
                                    • {formatDateTime(movement.movement_date)}
                                </p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="font-medium text-gray-900">
                                {movement.quantity_before} → {movement.quantity_after}
                            </p>
                            <p class="text-sm text-gray-500">
                                {movement.quantity_after - movement.quantity_before > 0 ? '+' : ''}
                                {movement.quantity_after - movement.quantity_before} units
                            </p>
                        </div>
                    </div>
                    {#if movement.notes}
                        <p class="text-sm text-gray-500 mt-2 ml-11">{movement.notes}</p>
                    {/if}
                </div>
            {/each}
        {/if}
    </div>
    <div class="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <a
            href="/stock/movements"
            class="text-sm font-medium text-blue-600 hover:text-blue-900"
        >
            View all movements →
        </a>
    </div>
</div>
                <!-- Low Stock Alerts -->
                <div class="bg-white rounded-lg shadow">
                    <div class="px-6 py-4 border-b border-gray-200">
                        <h3 class="text-lg font-medium text-gray-900">Low Stock Items</h3>
                        <p class="text-sm text-gray-500 mt-1">Items that need attention</p>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-gray-200">
                            <thead class="bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Stock</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Minimum</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-200">
                                {#if lowStockItems.length === 0}
                                    <tr>
                                        <td colspan="4" class="px-6 py-8 text-center text-gray-500">
                                            No low stock items
                                        </td>
                                    </tr>
                                {:else}
                                    {#each lowStockItems as item}
                                        <tr class="hover:bg-gray-50">
                                            <td class="px-6 py-4">
                                                <div class="flex items-center">
                                                    {#if item.images?.[0]}
                                                        <img
                                                            src={item.images[0]}
                                                            alt={item.title}
                                                            class="h-10 w-10 rounded-lg object-cover"
                                                        />
                                                    {:else}
                                                        <div class="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                                                            <Box class="w-5 h-5 text-gray-400" />
                                                        </div>
                                                    {/if}
                                                    <div class="ml-4">
                                                        <p class="text-sm font-medium text-gray-900">{item.title}</p>
                                                        <p class="text-sm text-gray-500">{item.inventory_number}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td class="px-6 py-4">
                                                <div class="text-sm text-gray-900">
                                                    {item.available_quantity || item.quantity} units
                                                </div>
                                                <div class="w-24 bg-gray-200 rounded-full h-2 mt-1">
                                                    <div
                                                        class="bg-red-600 h-2 rounded-full"
                                                        style={`width: ${Math.min(100, ((item.available_quantity || item.quantity) / 100) * 100)}%`}
                                                    ></div>
                                                </div>
                                            </td>
                                            <td class="px-6 py-4">
                                                <div class="text-sm text-gray-900">10 units</div>
                                                <div class="text-xs text-gray-500">Reorder point</div>
                                            </td>
                                            <td class="px-6 py-4">
                                                <span class="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                                    Low Stock
                                                </span>
                                            </td>
                                        </tr>
                                    {/each}
                                {/if}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Right Column -->
            <div class="space-y-6">
                <!-- Quick Actions -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                    <div class="space-y-3">
                        <a
                            href="/stock/movements/new"
                            class="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <TrendingUp class="w-5 h-5 mr-2" />
                            Record Movement
                        </a>
                        <a
                            href="/stock/counts/new"
                            class="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                            <BarChart3 class="w-5 h-5 mr-2" />
                            Start Count
                        </a>
                        <a
                            href="/stock/batches/new"
                            class="w-full flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                            <Package class="w-5 h-5 mr-2" />
                            Add Batch
                        </a>
                        <a
                            href="/stock/placements/new"
                            class="w-full flex items-center justify-center px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        >
                            <Users class="w-5 h-5 mr-2" />
                            Place in Bin
                        </a>
                    </div>
                </div>

                <!-- Expiring Batches -->
                <div class="bg-white rounded-lg shadow">
                    <div class="px-6 py-4 border-b border-gray-200">
                        <h3 class="text-lg font-medium text-gray-900">Expiring Batches</h3>
                        <p class="text-sm text-gray-500 mt-1">Need attention soon</p>
                    </div>
                    <div class="divide-y divide-gray-200">
                        {#if expiringBatches.length === 0}
                            <div class="p-6 text-center text-gray-500">
                                No expiring batches
                            </div>
                        {:else}
                            {#each expiringBatches as batch}
                                <div class="px-6 py-4 hover:bg-gray-50">
                                    <div class="flex items-center justify-between">
                                        <div>
                                            <p class="font-medium text-gray-900">{batch.batch_number}</p>
                                            <p class="text-sm text-gray-500">{batch.item?.title}</p>
                                        </div>
                                        <div class="text-right">
                                            <p class="text-sm font-medium text-orange-600">
                                                {batch.quantity_available} units
                                            </p>
                                            <p class="text-xs text-gray-500">
                                                {formatDate(batch.expiration_date)}
                                            </p>
                                        </div>
                                    </div>
                                    <div class="mt-2 text-xs text-orange-600 flex items-center">
                                        <AlertTriangle class="w-3 h-3 mr-1" />
                                        Expires soon
                                    </div>
                                </div>
                            {/each}
                        {/if}
                    </div>
                </div>

                <!-- Recent Counts -->
                <div class="bg-white rounded-lg shadow">
                    <div class="px-6 py-4 border-b border-gray-200">
                        <h3 class="text-lg font-medium text-gray-900">Recent Counts</h3>
                        <p class="text-sm text-gray-500 mt-1">Latest inventory counts</p>
                    </div>
                    <div class="divide-y divide-gray-200">
                        {#if recentCounts.length === 0}
                            <div class="p-6 text-center text-gray-500">
                                No recent counts
                            </div>
                        {:else}
                            {#each recentCounts as count}
                                <div class="px-6 py-4 hover:bg-gray-50">
                                    <div class="flex items-center justify-between">
                                        <div>
                                            <p class="font-medium text-gray-900">Count #{count.count_number}</p>
                                            <p class="text-sm text-gray-500">
                                                {formatDate(count.count_date)} • {count.location?.name}
                                            </p>
                                        </div>
                                        <span class={`px-2 py-1 text-xs font-medium rounded-full ${
                                            count.status === 'completed' ? 'bg-green-100 text-green-800' :
                                            count.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {count.status}
                                        </span>
                                    </div>
                                    <div class="mt-2 flex justify-between text-sm text-gray-500">
                                        <span>Expected: {count.expected_items_count || 0}</span>
                                        <span>Counted: {count.counted_items_count || 0}</span>
                                    </div>
                                </div>
                            {/each}
                        {/if}
                    </div>
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    /* Custom styles for stock dashboard */
    .bg-orange-100 {
        background-color: #ffedd5;
    }

    .text-orange-600 {
        color: #ea580c;
    }

    .bg-red-100 {
        background-color: #fee2e2;
    }

    .text-red-600 {
        color: #dc2626;
    }
</style>