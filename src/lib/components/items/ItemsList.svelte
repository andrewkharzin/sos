<script lang="ts">
    import { onMount } from 'svelte';
    import { ItemsAPI } from '$lib/api/items.api';
    import { formatCurrency } from '$lib/utils/validation';
    import { ITEM_STATUSES, ITEM_CONDITIONS } from '$lib/constants/items';
    import { CheckCircleSolid, PenSolid, TrashBinSolid, EyeSolid, DropboxSolid } from 'flowbite-svelte-icons';
    import type { Tables } from '$lib/types/database.types';

    // Type definitions
    type Item = Tables<'items'>;

    // State with proper typing
    let items = $state<Item[]>([]);
    let loading = $state(false);
    let error = $state<string | null>(null);
    let selectedItems = $state<string[]>([]);
    let showDeleteModal = $state(false);
    let stats = $state({
        total: 0,
        active: 0,
        draft: 0,
        lowStock: 0,
        totalValue: 0
    });

    // Filters
    let filters = $state({
        status: '',
        category_id: '',
        location_id: '',
        search: ''
    });

    // Pagination
    let pagination = $state({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
    });

    // Load items
    async function loadItems() {
        loading = true;
        error = null;

        try {
            const result = await ItemsAPI.getItems({
                page: pagination.page,
                limit: pagination.limit,
                status: filters.status || undefined,
                category_id: filters.category_id ? parseInt(filters.category_id) : undefined,
                location_id: filters.location_id || undefined,
                search: filters.search || undefined
            });

            items = result.items;
            pagination.total = result.total;
            pagination.totalPages = result.totalPages;
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load items';
            items = [];
        } finally {
            loading = false;
        }
    }

    // Load stats
    async function loadStats() {
        try {
            stats = await ItemsAPI.getStats();
        } catch (err) {
            console.error('Failed to load stats:', err);
        }
    }

    // Initialize
    onMount(() => {
        loadItems();
        loadStats();
    });

    // Handle filter changes
    function handleFilterChange() {
        pagination.page = 1;
        loadItems();
    }

    // Toggle item selection
    function toggleSelection(id: string) {
        selectedItems = selectedItems.includes(id)
            ? selectedItems.filter(itemId => itemId !== id)
            : [...selectedItems, id];
    }

    // Select all items
    function selectAll() {
        if (selectedItems.length === items.length) {
            selectedItems = [];
        } else {
            selectedItems = items.map(item => item.id);
        }
    }

    // Delete selected items
    async function deleteSelected() {
        if (!selectedItems.length) return;

        try {
            await ItemsAPI.deleteItems(selectedItems);
            selectedItems = [];
            showDeleteModal = false;
            await loadItems();
            await loadStats();
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to delete items';
        }
    }

    // Format date
    function formatDate(date: string): string {
        return new Date(date).toLocaleDateString('ru-RU');
    }

    // Get status color
    function getStatusColor(status: string): string {
        const statusConfig = ITEM_STATUSES.find(s => s.value === status);
        return statusConfig ? `bg-${statusConfig.color}-100 text-${statusConfig.color}-800` : 'bg-gray-100 text-gray-800';
    }

    // Get condition label
    function getConditionLabel(condition: string): string {
        const conditionConfig = ITEM_CONDITIONS.find(c => c.value === condition);
        return conditionConfig?.label || condition;
    }
</script>

<div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">Inventory Items</h1>
            <p class="text-gray-600">Manage your warehouse inventory</p>
        </div>
        <div class="flex space-x-3">
            <a
                href="/items/new"
                class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add New Item
            </a>
        </div>
    </div>

    <!-- Stats Overview -->
    <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div class="bg-white rounded-lg shadow p-4">
            <div class="flex items-center">
                <div class="p-2 bg-blue-100 rounded-lg mr-3">
                    <DropboxSolid class="w-6 h-6 text-blue-600" />
                </div>
                <div>
                    <p class="text-sm text-gray-600">Total Items</p>
                    <p class="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow p-4">
            <div class="flex items-center">
                <div class="p-2 bg-green-100 rounded-lg mr-3">
                    <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Active</p>
                    <p class="text-2xl font-bold text-gray-900">{stats.active}</p>
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow p-4">
            <div class="flex items-center">
                <div class="p-2 bg-yellow-100 rounded-lg mr-3">
                    <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.197 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Low Stock</p>
                    <p class="text-2xl font-bold text-gray-900">{stats.lowStock}</p>
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow p-4">
            <div class="flex items-center">
                <div class="p-2 bg-purple-100 rounded-lg mr-3">
                    <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Total Value</p>
                    <p class="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalValue)}</p>
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow p-4">
            <div class="flex items-center">
                <div class="p-2 bg-gray-100 rounded-lg mr-3">
                    <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2 2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Drafts</p>
                    <p class="text-2xl font-bold text-gray-900">{stats.draft}</p>
                </div>
            </div>
        </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow p-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <!-- Search -->
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Search</label>
                <input
                    type="text"
                    bind:value={filters.search}
                    on:input={handleFilterChange}
                    placeholder="Search items..."
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
            </div>

            <!-- Status Filter -->
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                    bind:value={filters.status}
                    on:change={handleFilterChange}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="">All Statuses</option>
                    {#each ITEM_STATUSES as status}
                        <option value={status.value}>{status.label}</option>
                    {/each}
                </select>
            </div>

            <!-- Actions -->
            <div class="md:col-span-2 flex items-end space-x-3">
                <button
                    on:click={loadItems}
                    class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    Apply Filters
                </button>
                <button
                    on:click={() => {
                        filters = { status: '', category_id: '', location_id: '', search: '' };
                        loadItems();
                    }}
                    class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                    Clear Filters
                </button>

                {#if selectedItems.length > 0}
                    <button
                        on:click={() => showDeleteModal = true}
                        class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    >
                        Delete Selected ({selectedItems.length})
                    </button>
                {/if}
            </div>
        </div>
    </div>

    <!-- Items Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
        {#if loading}
            <!-- Loading State -->
            <div class="p-8 text-center">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p class="mt-2 text-gray-600">Loading items...</p>
            </div>
        {:else if error}
            <!-- Error State -->
            <div class="p-8 text-center">
                <div class="text-red-600 mb-2">
                    <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.197 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>
                <p class="text-red-600 font-medium">{error}</p>
                <button
                    on:click={loadItems}
                    class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        {:else if items.length === 0}
            <!-- Empty State -->
            <div class="p-8 text-center">
                <div class="text-gray-400 mb-2">
                    <DropboxSolid class="w-12 h-12 mx-auto" />
                </div>
                <p class="text-gray-600 font-medium">No items found</p>
                <p class="text-gray-500 mt-1">Get started by adding your first item</p>
                <a
                    href="/items/new"
                    class="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add New Item
                </a>
            </div>
        {:else}
            <!-- Items Table -->
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <div class="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={selectedItems.length === items.length && items.length > 0}
                                        on:change={selectAll}
                                        class="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                    />
                                </div>
                            </th>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condition</th>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        {#each items as item}
                            <tr class="hover:bg-gray-50">
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <input
                                        type="checkbox"
                                        checked={selectedItems.includes(item.id)}
                                        on:change={() => toggleSelection(item.id)}
                                        class="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                    />
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="flex items-center">
                                        {#if item.images?.[0]}
                                            <img
                                                src={item.images[0]}
                                                alt={item.title}
                                                class="h-10 w-10 rounded-lg object-cover"
                                            />
                                        {:else}
                                            <div class="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                                                <DropboxSolid class="w-5 h-5 text-gray-400" />
                                            </div>
                                        {/if}
                                        <div class="ml-4">
                                            <div class="text-sm font-medium text-gray-900">{item.title}</div>
                                            {#if item.inventory_number}
                                                <div class="text-sm text-gray-500">{item.inventory_number}</div>
                                            {/if}
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm text-gray-900">{getConditionLabel(item.condition)}</div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm text-gray-900">
                                        {item.quantity} {item.quantity === 1 ? 'unit' : 'units'}
                                        {#if item.available_quantity !== null && item.available_quantity < item.quantity}
                                            <div class="text-xs text-yellow-600">
                                                ({item.reserved_quantity || 0} reserved)
                                            </div>
                                        {/if}
                                    </div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm font-medium text-gray-900">
                                        {formatCurrency(item.price)}
                                        {#if item.discount_percent && item.discount_percent > 0}
                                            <div class="text-xs text-green-600">
                                                {item.discount_percent}% off
                                            </div>
                                        {/if}
                                    </div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <span class={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                                        {#each ITEM_STATUSES as s}
                                            {#if s.value === item.status}{s.label}{/if}
                                        {/each}
                                    </span>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(item.created_at)}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div class="flex space-x-2">
                                        <a
                                            href={`/items/${item.id}`}
                                            class="text-blue-600 hover:text-blue-900"
                                            title="View"
                                        >
                                            <EyeSolid class="w-5 h-5" />
                                        </a>
                                        <a
                                            href={`/items/edit/${item.id}`}
                                            class="text-green-600 hover:text-green-900"
                                            title="Edit"
                                        >
                                            <PenSolid class="w-5 h-5" />
                                        </a>
                                        <button
                                            on:click={() => {
                                                selectedItems = [item.id];
                                                showDeleteModal = true;
                                            }}
                                            class="text-red-600 hover:text-red-900"
                                            title="Delete"
                                        >
                                            <TrashBinSolid class="w-5 h-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>

            <!-- Pagination - FIXED VERSION -->
            {#if pagination.totalPages > 1}
                <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                    <div class="flex-1 flex justify-between sm:hidden">
                        <button
                            on:click={() => {
                                if (pagination.page > 1) {
                                    pagination.page--;
                                    loadItems();
                                }
                            }}
                            disabled={pagination.page === 1}
                            class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        <button
                            on:click={() => {
                                if (pagination.page < pagination.totalPages) {
                                    pagination.page++;
                                    loadItems();
                                }
                            }}
                            disabled={pagination.page === pagination.totalPages}
                            class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                    <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div>
                            <p class="text-sm text-gray-700">
                                Showing <span class="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                                <span class="font-medium">
                                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                                </span> of{' '}
                                <span class="font-medium">{pagination.total}</span> results
                            </p>
                        </div>
                        <div>
                            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                <button
                                    on:click={() => {
                                        if (pagination.page > 1) {
                                            pagination.page = 1;
                                            loadItems();
                                        }
                                    }}
                                    disabled={pagination.page === 1}
                                    class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span class="sr-only">First</span>
                                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                                    </svg>
                                </button>

                                <!-- Simplified pagination without #const -->
                                {#each Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                    const pageNumber = i + Math.max(1, pagination.page - 2);
                                    return { pageNumber, show: pageNumber <= pagination.totalPages };
                                }) as item}
                                    {#if item.show}
                                        <button
                                            on:click={() => {
                                                pagination.page = item.pageNumber;
                                                loadItems();
                                            }}
                                            class={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                pagination.page === item.pageNumber
                                                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                            }`}
                                        >
                                            {item.pageNumber}
                                        </button>
                                    {/if}
                                {/each}

                                <button
                                    on:click={() => {
                                        if (pagination.page < pagination.totalPages) {
                                            pagination.page = pagination.totalPages;
                                            loadItems();
                                        }
                                    }}
                                    disabled={pagination.page === pagination.totalPages}
                                    class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span class="sr-only">Last</span>
                                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                                    </svg>
                                </button>
                            </nav>
                        </div>
                    </div>
                </div>
            {/if}
        {/if}
    </div>
</div>

<!-- Delete Confirmation Modal -->
{#if showDeleteModal}
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div class="p-6">
                <div class="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
                    <TrashBinSolid class="w-6 h-6 text-red-600" />
                </div>
                <div class="mt-3 text-center">
                    <h3 class="text-lg font-medium text-gray-900">Delete Items</h3>
                    <div class="mt-2">
                        <p class="text-sm text-gray-500">
                            Are you sure you want to delete {selectedItems.length} item{selectedItems.length === 1 ? '' : 's'}?
                            This action cannot be undone.
                        </p>
                    </div>
                </div>
                <div class="mt-6 flex justify-center space-x-3">
                    <button
                        on:click={() => showDeleteModal = false}
                        class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                    >
                        Cancel
                    </button>
                    <button
                        on:click={deleteSelected}
                        class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if}