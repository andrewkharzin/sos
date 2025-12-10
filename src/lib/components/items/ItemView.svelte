<script lang="ts">
    import { onMount } from 'svelte';
    import { ItemsAPI } from '$lib/api/items.api';
    import { formatCurrency } from '$lib/utils/validation';
    import { ITEM_CONDITIONS, ITEM_STATUSES, VISIBILITY_TYPES } from '$lib/constants/items';
    import type { Tables } from '$lib/types/database.types';

    export let itemId: string;

    let item = $state<Tables<'items'> | null>(null);
    let loading = $state(true);
    let error = $state<string | null>(null);
    let movements = $state<Tables<'inventory_movements'>[]>([]);

    onMount(() => {
        loadItem();
        loadMovements();
    });

    async function loadItem() {
        loading = true;
        error = null;

        try {
            item = await ItemsAPI.getItem(itemId);
            if (!item) {
                error = 'Item not found';
            }
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load item';
        } finally {
            loading = false;
        }
    }

    async function loadMovements() {
        try {
            const result = await ItemsAPI.getMovements(itemId);
            movements = result.movements;
        } catch (err) {
            console.error('Failed to load movements:', err);
        }
    }

    function getConditionLabel(condition: string) {
        return ITEM_CONDITIONS.find(c => c.value === condition)?.label || condition;
    }

    function getStatusLabel(status: string) {
        return ITEM_STATUSES.find(s => s.value === status)?.label || status;
    }

    function getVisibilityLabel(visibility: string) {
        return VISIBILITY_TYPES.find(v => v.value === visibility)?.label || visibility;
    }

    function formatDate(date: string) {
        return new Date(date).toLocaleDateString('ru-RU', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
</script>

<div class="space-y-6">
    {#if loading}
        <div class="text-center py-8">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p class="mt-2 text-gray-600">Loading item...</p>
        </div>
    {:else if error}
        <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div class="text-red-600 mb-2">
                <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.197 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
            </div>
            <p class="text-red-600 font-medium">{error}</p>
            <a
                href="/items"
                class="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                Back to Items
            </a>
        </div>
    {:else if item}
        <!-- Header -->
        <div class="flex items-center justify-between">
            <div>
                <div class="flex items-center space-x-3">
                    <h1 class="text-2xl font-bold text-gray-900">{item.title}</h1>
                    <span class="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                        {getStatusLabel(item.status)}
                    </span>
                </div>
                {#if item.inventory_number}
                    <p class="text-gray-600 mt-1">#{item.inventory_number}</p>
                {/if}
            </div>
            <div class="flex space-x-3">
                <a
                    href={`/items/edit/${item.id}`}
                    class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    Edit Item
                </a>
                <a
                    href="/items"
                    class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                    Back to List
                </a>
            </div>
        </div>

        <!-- Main Content -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left Column -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Images -->
                {#if item.images?.length > 0}
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-lg font-medium text-gray-900 mb-4">Images</h3>
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {#each item.images as image, i}
                                <div class="relative">
                                    <img
                                        src={image}
                                        alt={`${item.title} - Image ${i + 1}`}
                                        class="h-40 w-full rounded-lg object-cover"
                                    />
                                </div>
                            {/each}
                        </div>
                    </div>
                {/if}

                <!-- Description -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Description</h3>
                    <div class="prose max-w-none">
                        {#if item.description}
                            <p class="text-gray-700 whitespace-pre-line">{item.description}</p>
                        {:else}
                            <p class="text-gray-500 italic">No description provided</p>
                        {/if}
                    </div>
                </div>

                <!-- Inventory Movements -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Inventory History</h3>
                    {#if movements.length === 0}
                        <p class="text-gray-500 text-center py-4">No movement history</p>
                    {:else}
                        <div class="space-y-4">
                            {#each movements as movement}
                                <div class="border-l-4 border-blue-500 pl-4 py-2">
                                    <div class="flex justify-between">
                                        <span class="font-medium text-gray-900">{movement.movement_type}</span>
                                        <span class="text-sm text-gray-500">
                                            {formatDate(movement.movement_date)}
                                        </span>
                                    </div>
                                    <div class="text-sm text-gray-600 mt-1">
                                        Quantity: {movement.quantity_before} → {movement.quantity_after}
                                    </div>
                                    {#if movement.notes}
                                        <p class="text-sm text-gray-500 mt-1">{movement.notes}</p>
                                    {/if}
                                </div>
                            {/each}
                        </div>
                    {/if}
                </div>
            </div>

            <!-- Right Column -->
            <div class="space-y-6">
                <!-- Quick Stats -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Stats</h3>
                    <div class="space-y-4">
                        <div>
                            <p class="text-sm text-gray-600">Inventory Number</p>
                            <p class="font-medium">{item.inventory_number || '—'}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Created</p>
                            <p class="font-medium">{formatDate(item.created_at)}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Last Updated</p>
                            <p class="font-medium">{formatDate(item.updated_at)}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Views</p>
                            <p class="font-medium">{item.views_count || 0}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Favorites</p>
                            <p class="font-medium">{item.favorites_count || 0}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Requests</p>
                            <p class="font-medium">{item.requests_count || 0}</p>
                        </div>
                    </div>
                </div>

                <!-- Item Details -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Item Details</h3>
                    <div class="space-y-4">
                        <div>
                            <p class="text-sm text-gray-600">Condition</p>
                            <p class="font-medium">{getConditionLabel(item.condition)}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Brand</p>
                            <p class="font-medium">{item.brand || '—'}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Model</p>
                            <p class="font-medium">{item.model || '—'}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Serial Number</p>
                            <p class="font-medium">{item.serial_number || '—'}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Visibility</p>
                            <p class="font-medium">{getVisibilityLabel(item.visibility)}</p>
                        </div>
                        {#if item.tags?.length > 0}
                            <div>
                                <p class="text-sm text-gray-600">Tags</p>
                                <div class="flex flex-wrap gap-1 mt-1">
                                    {#each item.tags as tag}
                                        <span class="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                                            {tag}
                                        </span>
                                    {/each}
                                </div>
                            </div>
                        {/if}
                    </div>
                </div>

                <!-- Pricing & Stock -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Pricing & Stock</h3>
                    <div class="space-y-4">
                        <div>
                            <p class="text-sm text-gray-600">Current Price</p>
                            <p class="text-xl font-bold text-gray-900">
                                {formatCurrency(item.price)}
                                {#if item.discount_percent && item.discount_percent > 0}
                                    <span class="text-sm text-green-600 ml-2">
                                        ({item.discount_percent}% off)
                                    </span>
                                {/if}
                            </p>
                            {#if item.discount_price}
                                <p class="text-sm text-gray-500">
                                    Discount price: {formatCurrency(item.discount_price)}
                                </p>
                            {/if}
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Cost Price</p>
                            <p class="font-medium">{formatCurrency(item.cost_price)}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Original Price</p>
                            <p class="font-medium">{formatCurrency(item.original_price)}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Quantity</p>
                            <div class="space-y-1">
                                <p class="font-medium">
                                    {item.quantity} {item.quantity === 1 ? 'unit' : 'units'}
                                </p>
                                <p class="text-sm text-gray-600">
                                    Available: {item.available_quantity || item.quantity} units
                                </p>
                                {#if item.reserved_quantity && item.reserved_quantity > 0}
                                    <p class="text-sm text-yellow-600">
                                        Reserved: {item.reserved_quantity} units
                                    </p>
                                {/if}
                            </div>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Negotiable</p>
                            <p class="font-medium">{item.is_negotiable ? 'Yes' : 'No'}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Offers Allowed</p>
                            <p class="font-medium">{item.allow_offers ? 'Yes' : 'No'}</p>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                    <div class="space-y-3">
                        <a
                            href={`/items/edit/${item.id}`}
                            class="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit Item
                        </a>
                        <a
                            href="/items"
                            class="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to List
                        </a>
                    </div>
                </div>
            </div>
        </div>
    {/if}
</div>