<script lang="ts">
    import { onMount } from 'svelte';
    import { StockAPI } from '$lib/api/stock.api';
    import { MOVEMENT_TYPES, REFERENCE_TYPES } from '$lib/types/stock';
    import { formatCurrency } from '$lib/utils/validation';
    import {
        TrendingUp,
        TrendingDown,
        MoveHorizontal,
        GitCompare,
        Calculator,
        Calendar,
        Filter,
        Download,
        Package,
        AlertCircle,
        RefreshCw
    } from '@lucide/svelte';

    // State
    let movements = $state([]);
    let loading = $state(false);
    let error = $state<string | null>(null);

    // Filters
    let filters = $state({
        movement_type: '',
        item_id: '',
        date_from: '',
        date_to: '',
        reference_type: ''
    });

    // Pagination
    let pagination = $state({
        page: 1,
        limit: 50,
        total: 0,
        totalPages: 0
    });

    // Summary stats
    let summary = $state({
        totalIncoming: 0,
        totalOutgoing: 0,
        totalValueIn: 0,
        totalValueOut: 0
    });

    // Helper function to get color classes
    function getMovementColorClasses(type: string): { bg: string, text: string } {
        const movement = MOVEMENT_TYPES.find(m => m.value === type);
        const color = movement?.color || 'gray';

        const colorMap: Record<string, { bg: string, text: string }> = {
            'blue': { bg: 'bg-blue-100', text: 'text-blue-600' },
            'green': { bg: 'bg-green-100', text: 'text-green-600' },
            'red': { bg: 'bg-red-100', text: 'text-red-600' },
            'yellow': { bg: 'bg-yellow-100', text: 'text-yellow-600' },
            'purple': { bg: 'bg-purple-100', text: 'text-purple-600' },
            'orange': { bg: 'bg-orange-100', text: 'text-orange-600' },
            'gray': { bg: 'bg-gray-100', text: 'text-gray-600' }
        };

        return colorMap[color] || colorMap['gray'];
    }

    // Helper function to get text color classes
    function getMovementTextColor(type: string): string {
        const movement = MOVEMENT_TYPES.find(m => m.value === type);
        const color = movement?.color || 'gray';

        const colorMap: Record<string, string> = {
            'blue': 'text-blue-800',
            'green': 'text-green-800',
            'red': 'text-red-800',
            'yellow': 'text-yellow-800',
            'purple': 'text-purple-800',
            'orange': 'text-orange-800',
            'gray': 'text-gray-800'
        };

        return colorMap[color] || colorMap['gray'];
    }

    // Load movements
    async function loadMovements() {
        loading = true;
        error = null;

        try {
            const result = await StockAPI.getMovements({
                page: pagination.page,
                limit: pagination.limit,
                movement_type: filters.movement_type || undefined,
                item_id: filters.item_id || undefined,
                date_from: filters.date_from || undefined,
                date_to: filters.date_to || undefined
            });

            movements = result.movements;
            pagination.total = result.total;
            pagination.totalPages = result.totalPages;

            // Calculate summary
            calculateSummary();

        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load movements';
            movements = [];
        } finally {
            loading = false;
        }
    }

    // Calculate summary stats
    function calculateSummary() {
        const newSummary = {
            totalIncoming: 0,
            totalOutgoing: 0,
            totalValueIn: 0,
            totalValueOut: 0
        };

        movements.forEach(movement => {
            const change = movement.quantity_after - movement.quantity_before;
            const value = change * (movement.unit_price || movement.unit_cost || 0);

            if (change > 0) {
                newSummary.totalIncoming += change;
                newSummary.totalValueIn += value;
            } else if (change < 0) {
                newSummary.totalOutgoing += Math.abs(change);
                newSummary.totalValueOut += Math.abs(value);
            }
        });

        summary = newSummary;
    }

    // Initialize
    onMount(() => {
        loadMovements();
    });

    // Handle filter changes
    function handleFilterChange() {
        pagination.page = 1;
        loadMovements();
    }

    // Reset filters
    function resetFilters() {
        filters = {
            movement_type: '',
            item_id: '',
            date_from: '',
            date_to: '',
            reference_type: ''
        };
        loadMovements();
    }

    // Format date
    function formatDate(date: string): string {
        return new Date(date).toLocaleDateString('ru-RU');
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
        switch (type) {
            case 'incoming': return TrendingUp;
            case 'outgoing': return TrendingDown;
            case 'transfer': return GitCompare;
            case 'adjustment': return MoveHorizontal;
            case 'count_correction': return Calculator;
            default: return MoveHorizontal;
        }
    }

    // Get movement color
    function getMovementColor(type: string): string {
        const movement = MOVEMENT_TYPES.find(m => m.value === type);
        return movement?.color || 'gray';
    }

    // Export to CSV
    function exportToCSV() {
        const headers = ['Date', 'Item', 'Type', 'Before', 'After', 'Change', 'Value', 'Notes'];
        const rows = movements.map(m => [
            formatDateTime(m.movement_date),
            m.item?.title || 'Unknown',
            MOVEMENT_TYPES.find(t => t.value === m.movement_type)?.label || m.movement_type,
            m.quantity_before,
            m.quantity_after,
            m.quantity_after - m.quantity_before,
            formatCurrency((m.quantity_after - m.quantity_before) * (m.unit_price || m.unit_cost || 0)),
            m.notes || ''
        ]);

        const csvContent = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stock-movements-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    }
</script>

<div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">Stock Movements</h1>
            <p class="text-gray-600">Track all inventory changes and adjustments</p>
        </div>
        <div class="flex space-x-3">
            <button
                on:click={exportToCSV}
                class="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
                <Download class="w-5 h-5 mr-2" />
                Export CSV
            </button>
            <a
                href="/stock/movements/new"
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
                <TrendingUp class="w-5 h-5 mr-2" />
                New Movement
            </a>
        </div>
    </div>

    <!-- Summary Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-600">Total Incoming</p>
                    <p class="text-2xl font-bold text-gray-900 mt-2">+{summary.totalIncoming}</p>
                    <p class="text-sm text-green-600 mt-1">{formatCurrency(summary.totalValueIn)}</p>
                </div>
                <div class="p-3 bg-green-100 rounded-lg">
                    <TrendingUp class="w-6 h-6 text-green-600" />
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-600">Total Outgoing</p>
                    <p class="text-2xl font-bold text-gray-900 mt-2">-{summary.totalOutgoing}</p>
                    <p class="text-sm text-red-600 mt-1">{formatCurrency(summary.totalValueOut)}</p>
                </div>
                <div class="p-3 bg-red-100 rounded-lg">
                    <TrendingDown class="w-6 h-6 text-red-600" />
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-600">Net Change</p>
                    <p class={`text-2xl font-bold mt-2 ${
                        summary.totalIncoming - summary.totalOutgoing > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                        {summary.totalIncoming - summary.totalOutgoing > 0 ? '+' : ''}
                        {summary.totalIncoming - summary.totalOutgoing}
                    </p>
                    <p class="text-sm text-gray-500 mt-1">Units this period</p>
                </div>
                <div class="p-3 bg-blue-100 rounded-lg">
                    <GitCompare class="w-6 h-6 text-blue-600" />
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-600">Total Movements</p>
                    <p class="text-2xl font-bold text-gray-900 mt-2">{pagination.total}</p>
                    <p class="text-sm text-gray-500 mt-1">Records found</p>
                </div>
                <div class="p-3 bg-purple-100 rounded-lg">
                    <Calculator class="w-6 h-6 text-purple-600" />
                </div>
            </div>
        </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-medium text-gray-900">Filters</h3>
            <div class="flex items-center text-sm text-gray-500">
                <Filter class="w-4 h-4 mr-1" />
                {pagination.total} records
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <!-- Movement Type -->
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Movement Type</label>
                <select
                    bind:value={filters.movement_type}
                    on:change={handleFilterChange}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">All Types</option>
                    {#each MOVEMENT_TYPES as type}
                        <option value={type.value}>{type.label}</option>
                    {/each}
                </select>
            </div>

            <!-- Date From -->
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                <input
                    type="date"
                    bind:value={filters.date_from}
                    on:change={handleFilterChange}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
            </div>

            <!-- Date To -->
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                <input
                    type="date"
                    bind:value={filters.date_to}
                    on:change={handleFilterChange}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
            </div>

            <!-- Actions -->
            <div class="md:col-span-2 flex items-end space-x-3">
                <button
                    on:click={loadMovements}
                    class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    Apply Filters
                </button>
                <button
                    on:click={resetFilters}
                    class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                    Clear Filters
                </button>
            </div>
        </div>
    </div>

    <!-- Movements Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
        {#if loading}
            <!-- Loading State -->
            <div class="p-8 text-center">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p class="mt-2 text-gray-600">Loading movements...</p>
            </div>
        {:else if error}
            <!-- Error State -->
            <div class="p-8 text-center">
                <div class="text-red-600 mb-2">
                    <AlertCircle class="w-12 h-12 mx-auto" />
                </div>
                <p class="text-red-600 font-medium">{error}</p>
                <button
                    on:click={loadMovements}
                    class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        {:else if movements.length === 0}
            <!-- Empty State -->
            <div class="p-8 text-center">
                <div class="text-gray-400 mb-2">
                    <GitCompare class="w-12 h-12 mx-auto" />
                </div>
                <p class="text-gray-600 font-medium">No movements found</p>
                <p class="text-gray-500 mt-1">Start tracking your inventory changes</p>
                <a
                    href="/stock/movements/new"
                    class="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    <TrendingUp class="w-5 h-5 mr-2" />
                    Record First Movement
                </a>
            </div>
        {:else}
            <!-- Movements Table -->
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        {#each movements as movement}
                            <tr class="hover:bg-gray-50">
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm text-gray-900">{formatDateTime(movement.movement_date)}</div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="flex items-center">
                                        {#if movement.item?.images?.[0]}
                                            <img
                                                src={movement.item.images[0]}
                                                alt={movement.item.title}
                                                class="h-8 w-8 rounded-lg object-cover mr-3"
                                            />
                                        {/if}
                                        <div>
                                            <div class="text-sm font-medium text-gray-900">{movement.item?.title}</div>
                                            <div class="text-xs text-gray-500">{movement.item?.inventory_number}</div>
                                        </div>
                                    </div>
                                </td>

                                <td class="px-6 py-4 whitespace-nowrap">
    <div class="flex items-center">
        {#if getMovementColorClasses(movement.movement_type)}
            {#if getMovementTextColor(movement.movement_type)}
                <div class="w-8 h-8 rounded-full {getMovementColorClasses(movement.movement_type).bg} flex items-center justify-center mr-2">
                    <svelte:component
                        this={getMovementIcon(movement.movement_type)}
                        class="w-4 h-4 {getMovementColorClasses(movement.movement_type).text}"
                    />
                </div>
                <span class="text-sm font-medium {getMovementTextColor(movement.movement_type)}">
                    {#each MOVEMENT_TYPES as type}
                        {#if type.value === movement.movement_type}{type.label}{/if}
                    {/each}
                </span>
            {/if}
        {/if}
    </div>
</td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm text-gray-900">
                                        {formatCurrency((movement.quantity_after - movement.quantity_before) * (movement.unit_price || movement.unit_cost || 0))}
                                    </div>
                                    {#if movement.unit_price}
                                        <div class="text-xs text-gray-500">
                                            @ {formatCurrency(movement.unit_price)}
                                        </div>
                                    {/if}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm text-gray-900">
                                        {movement.location_from?.name ? `${movement.location_from.name} →` : ''}
                                        {movement.location_to?.name || 'N/A'}
                                    </div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm text-gray-900">{movement.user?.full_name || movement.user?.username}</div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="text-sm text-gray-500 max-w-xs truncate">{movement.notes || '—'}</div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>

            <!-- Pagination -->
            {#if pagination.totalPages > 1}
                <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200">
                    <div class="flex-1 flex justify-between">
                        <button
                            on:click={() => {
                                if (pagination.page > 1) {
                                    pagination.page--;
                                    loadMovements();
                                }
                            }}
                            disabled={pagination.page === 1}
                            class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <div class="flex items-center">
                            <span class="text-sm text-gray-700">
                                Page <span class="font-medium">{pagination.page}</span> of{' '}
                                <span class="font-medium">{pagination.totalPages}</span>
                            </span>
                        </div>
                        <button
                            on:click={() => {
                                if (pagination.page < pagination.totalPages) {
                                    pagination.page++;
                                    loadMovements();
                                }
                            }}
                            disabled={pagination.page === pagination.totalPages}
                            class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            {/if}
        {/if}
    </div>
</div>