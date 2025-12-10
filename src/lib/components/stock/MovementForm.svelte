<script lang="ts">
    import { onMount } from 'svelte';
    import { StockAPI } from '$lib/api/stock.api';
    import { ItemsAPI } from '$lib/api/items.api';
    import { MOVEMENT_TYPES, REFERENCE_TYPES } from '$lib/types/stock';
    import type { Tables, TablesInsert } from '$lib/types/database.types';

    // Define props
    export let movementId: string | null = null;
    export let onSave: (movement: Tables<'inventory_movements'>) => void = () => {};
    export let onCancel: () => void = () => {};

    // Form state
    let formData = $state<TablesInsert<'inventory_movements'>>({
        item_id: '',
        movement_type: 'incoming',
        quantity_before: 0,
        quantity_after: 0,
        unit_cost: null,
        unit_price: null,
        location_from_id: null,
        location_to_id: null,
        user_id: '',
        notes: '',
        reference_type: null,
        reference_id: null,
        movement_date: new Date().toISOString()
    } as any);

    let loading = $state(false);
    let saving = $state(false);
    let error = $state<string | null>(null);

    // Options
    let items = $state<Tables<'items'>[]>([]);
    let locations = $state<Tables<'locations'>[]>([]);
    let selectedItem = $state<Tables<'items'> | null>(null);

    // Initialize form
    onMount(async () => {
        loading = true;

        try {
            // Load items and locations
            [items, locations] = await Promise.all([
                ItemsAPI.getItems({ limit: 100 }).then(res => res.items),
                ItemsAPI.getLocations()
            ]);

            // Set current user (in real app, get from auth)
            formData.user_id = 'current-user-id';

        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load data';
        } finally {
            loading = false;
        }
    });

    // Handle form submission
    async function handleSubmit(e: Event) {
        e.preventDefault();

        // Validate form
        if (!formData.item_id) {
            error = 'Please select an item';
            return;
        }

        if (formData.quantity_before === undefined || formData.quantity_after === undefined) {
            error = 'Quantity before and after are required';
            return;
        }

        saving = true;
        error = null;

        try {
            let savedMovement: Tables<'inventory_movements'>;

            // Get current item quantity for quantity_before if not set
            if (formData.quantity_before === 0 && selectedItem) {
                formData.quantity_before = selectedItem.quantity;
            }

            if (movementId) {
                // Update existing movement (if needed)
                // Note: Usually movements shouldn't be edited, but you can implement if needed
                throw new Error('Editing movements is not supported');
            } else {
                // Create new movement
                savedMovement = await StockAPI.createMovement(formData);
            }

            onSave(savedMovement);
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to save movement';
        } finally {
            saving = false;
        }
    }

    // Handle field change
    function handleChange(field: keyof typeof formData, value: any) {
        formData = { ...formData, [field]: value };

        // When item changes, update selected item
        if (field === 'item_id') {
            selectedItem = items.find(item => item.id === value) || null;
            if (selectedItem) {
                formData.quantity_before = selectedItem.quantity;
                formData.quantity_after = selectedItem.quantity;
            }
        }

        // Calculate quantity change
        if ((field === 'quantity_before' || field === 'quantity_after') && formData.quantity_before !== undefined) {
            // Quantity change is calculated automatically
        }
    }

    // Handle movement type change
    function handleMovementTypeChange(type: string) {
        formData.movement_type = type;

        // Set default quantity adjustments based on movement type
        if (selectedItem) {
            switch (type) {
                case 'incoming':
                    formData.quantity_after = (formData.quantity_before || selectedItem.quantity) + 1;
                    break;
                case 'outgoing':
                    formData.quantity_after = Math.max(0, (formData.quantity_before || selectedItem.quantity) - 1);
                    break;
                case 'transfer':
                case 'adjustment':
                    formData.quantity_after = formData.quantity_before || selectedItem.quantity;
                    break;
            }
        }
    }

    // Calculate quantity change
    function getQuantityChange(): number {
        if (formData.quantity_before === undefined || formData.quantity_after === undefined) {
            return 0;
        }
        return formData.quantity_after - formData.quantity_before;
    }

    // Calculate value change
    function getValueChange(): number {
        const quantityChange = getQuantityChange();
        const unitPrice = formData.unit_price || formData.unit_cost || 0;
        return quantityChange * unitPrice;
    }
</script>

<form on:submit={handleSubmit} class="space-y-6">
    {#if loading}
        <div class="text-center py-8">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p class="mt-2 text-gray-600">Loading...</p>
        </div>
    {:else}
        <!-- Error Message -->
        {#if error}
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                <div class="flex">
                    <div class="flex-shrink-0">
                        <svg class="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.197 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                    <div class="ml-3">
                        <p class="text-sm text-red-800">{error}</p>
                    </div>
                </div>
            </div>
        {/if}

        <!-- Basic Information -->
        <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Movement Details</h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Item Selection -->
                <div class="md:col-span-2">
                    <label for="item_id" class="block text-sm font-medium text-gray-700 mb-1">
                        Item *
                    </label>
                    <select
                        id="item_id"
                        bind:value={formData.item_id}
                        on:change={(e) => handleChange('item_id', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    >
                        <option value="">Select an item</option>
                        {#each items as item}
                            <option value={item.id}>
                                {item.title} ({item.inventory_number}) - Stock: {item.quantity}
                            </option>
                        {/each}
                    </select>
                    {#if selectedItem}
                        <div class="mt-2 p-3 bg-gray-50 rounded-lg">
                            <div class="flex items-center">
                                {#if selectedItem.images?.[0]}
                                    <img
                                        src={selectedItem.images[0]}
                                        alt={selectedItem.title}
                                        class="h-12 w-12 rounded-lg object-cover mr-3"
                                    />
                                {/if}
                                <div>
                                    <p class="font-medium text-gray-900">{selectedItem.title}</p>
                                    <p class="text-sm text-gray-500">
                                        Current stock: {selectedItem.quantity} units •
                                        Available: {selectedItem.available_quantity || selectedItem.quantity} units
                                    </p>
                                </div>
                            </div>
                        </div>
                    {/if}
                </div>

                <!-- Movement Type -->
                <div class="md:col-span-2">
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        Movement Type *
                    </label>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {#each MOVEMENT_TYPES as type}
                            <button
                                type="button"
                                on:click={() => handleMovementTypeChange(type.value)}
                                class={`p-3 border rounded-lg text-center transition-colors ${
                                    formData.movement_type === type.value
                                        ? `border-${type.color}-500 bg-${type.color}-50 text-${type.color}-700`
                                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <div class="font-medium">{type.label}</div>
                            </button>
                        {/each}
                    </div>
                </div>

                <!-- Movement Date -->
                <div>
                    <label for="movement_date" class="block text-sm font-medium text-gray-700 mb-1">
                        Movement Date *
                    </label>
                    <input
                        type="datetime-local"
                        id="movement_date"
                        bind:value={formData.movement_date?.split('.')[0].slice(0, 16)}
                        on:input={(e) => handleChange('movement_date', e.target.value + ':00Z')}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    />
                </div>

                <!-- Reference Type -->
                <div>
                    <label for="reference_type" class="block text-sm font-medium text-gray-700 mb-1">
                        Reference Type
                    </label>
                    <select
                        id="reference_type"
                        bind:value={formData.reference_type}
                        on:change={(e) => handleChange('reference_type', e.target.value || null)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">No Reference</option>
                        {#each REFERENCE_TYPES as ref}
                            <option value={ref.value}>{ref.label}</option>
                        {/each}
                    </select>
                </div>

                <!-- Reference ID -->
                <div>
                    <label for="reference_id" class="block text-sm font-medium text-gray-700 mb-1">
                        Reference ID
                    </label>
                    <input
                        type="text"
                        id="reference_id"
                        bind:value={formData.reference_id}
                        on:input={(e) => handleChange('reference_id', e.target.value || null)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Optional"
                    />
                </div>
            </div>
        </div>

        <!-- Quantity & Locations -->
        <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Quantity & Locations</h3>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <!-- Quantity Before -->
                <div>
                    <label for="quantity_before" class="block text-sm font-medium text-gray-700 mb-1">
                        Quantity Before *
                    </label>
                    <input
                        type="number"
                        id="quantity_before"
                        bind:value={formData.quantity_before}
                        on:input={(e) => handleChange('quantity_before', parseInt(e.target.value) || 0)}
                        min="0"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    />
                    <p class="text-xs text-gray-500 mt-1">Current stock level</p>
                </div>

                <!-- Quantity After -->
                <div>
                    <label for="quantity_after" class="block text-sm font-medium text-gray-700 mb-1">
                        Quantity After *
                    </label>
                    <input
                        type="number"
                        id="quantity_after"
                        bind:value={formData.quantity_after}
                        on:input={(e) => handleChange('quantity_after', parseInt(e.target.value) || 0)}
                        min="0"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    />
                    <p class="text-xs text-gray-500 mt-1">New stock level</p>
                </div>

                <!-- Quantity Change -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                        Quantity Change
                    </label>
                    <div class={`px-3 py-2 border rounded-lg ${
                        getQuantityChange() > 0
                            ? 'border-green-300 bg-green-50 text-green-700'
                            : getQuantityChange() < 0
                            ? 'border-red-300 bg-red-50 text-red-700'
                            : 'border-gray-300 bg-gray-50 text-gray-700'
                    }`}>
                        <div class="font-medium text-lg">
                            {getQuantityChange() > 0 ? '+' : ''}{getQuantityChange()} units
                        </div>
                        <div class="text-xs">
                            {getQuantityChange() > 0 ? 'Increase' : getQuantityChange() < 0 ? 'Decrease' : 'No change'}
                        </div>
                    </div>
                </div>

                <!-- From Location -->
                <div>
                    <label for="location_from_id" class="block text-sm font-medium text-gray-700 mb-1">
                        From Location
                    </label>
                    <select
                        id="location_from_id"
                        bind:value={formData.location_from_id}
                        on:change={(e) => handleChange('location_from_id', e.target.value || null)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">No Location</option>
                        {#each locations as location}
                            <option value={location.id}>{location.name} ({location.location_code})</option>
                        {/each}
                    </select>
                </div>

                <!-- To Location -->
                <div>
                    <label for="location_to_id" class="block text-sm font-medium text-gray-700 mb-1">
                        To Location
                    </label>
                    <select
                        id="location_to_id"
                        bind:value={formData.location_to_id}
                        on:change={(e) => handleChange('location_to_id', e.target.value || null)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">No Location</option>
                        {#each locations as location}
                            <option value={location.id}>{location.name} ({location.location_code})</option>
                        {/each}
                    </select>
                </div>
            </div>
        </div>

        <!-- Pricing -->
        <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Pricing</h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Unit Cost -->
                <div>
                    <label for="unit_cost" class="block text-sm font-medium text-gray-700 mb-1">
                        Unit Cost
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span class="text-gray-500">₽</span>
                        </div>
                        <input
                            type="number"
                            id="unit_cost"
                            bind:value={formData.unit_cost}
                            on:input={(e) => handleChange('unit_cost', e.target.value ? parseFloat(e.target.value) : null)}
                            min="0"
                            step="0.01"
                            class="pl-7 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Cost per unit"
                        />
                    </div>
                </div>

                <!-- Unit Price -->
                <div>
                    <label for="unit_price" class="block text-sm font-medium text-gray-700 mb-1">
                        Unit Price
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span class="text-gray-500">₽</span>
                        </div>
                        <input
                            type="number"
                            id="unit_price"
                            bind:value={formData.unit_price}
                            on:input={(e) => handleChange('unit_price', e.target.value ? parseFloat(e.target.value) : null)}
                            min="0"
                            step="0.01"
                            class="pl-7 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Selling price per unit"
                        />
                    </div>
                </div>

                <!-- Value Change -->
                <div class="md:col-span-2">
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                        Value Impact
                    </label>
                    <div class={`p-4 border rounded-lg ${
                        getValueChange() > 0
                            ? 'border-green-300 bg-green-50'
                            : getValueChange() < 0
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-300 bg-gray-50'
                    }`}>
                        <div class="flex justify-between items-center">
                            <div>
                                <div class="text-sm text-gray-600">Total Value Change</div>
                                <div class={`text-2xl font-bold ${
                                    getValueChange() > 0 ? 'text-green-700' :
                                    getValueChange() < 0 ? 'text-red-700' : 'text-gray-700'
                                }`}>
                                    {getValueChange() > 0 ? '+' : ''}₽{Math.abs(getValueChange()).toFixed(2)}
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="text-sm text-gray-600">{Math.abs(getQuantityChange())} units</div>
                                <div class="text-sm text-gray-500">
                                    @ ₽{(formData.unit_price || formData.unit_cost || 0).toFixed(2)}/unit
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Notes -->
        <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>

            <div>
                <label for="notes" class="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                </label>
                <textarea
                    id="notes"
                    bind:value={formData.notes}
                    on:input={(e) => handleChange('notes', e.target.value)}
                    rows={3}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Add any notes about this movement (reason, condition, etc.)"
                ></textarea>
                <p class="text-xs text-gray-500 mt-1">Optional: Reason for movement, condition notes, etc.</p>
            </div>
        </div>

        <!-- Form Actions -->
        <div class="flex justify-end space-x-3">
            <button
                type="button"
                on:click={onCancel}
                class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                disabled={saving}
            >
                Cancel
            </button>
            <button
                type="submit"
                disabled={saving}
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {#if saving}
                    <span class="flex items-center">
                        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Recording...
                    </span>
                {:else}
                    Record Movement
                {/if}
            </button>
        </div>
    {/if}
</form>

<style>
    /* Movement type colors */
    .bg-green-50 { background-color: #f0fdf4; }
    .border-green-300 { border-color: #86efac; }
    .text-green-700 { color: #15803d; }

    .bg-red-50 { background-color: #fef2f2; }
    .border-red-300 { border-color: #fca5a5; }
    .text-red-700 { color: #b91c1c; }

    .bg-blue-50 { background-color: #eff6ff; }
    .border-blue-300 { border-color: #93c5fd; }
    .text-blue-700 { color: #1d4ed8; }

    .bg-yellow-50 { background-color: #fefce8; }
    .border-yellow-300 { border-color: #fde047; }
    .text-yellow-700 { color: #a16207; }

    .bg-purple-50 { background-color: #faf5ff; }
    .border-purple-300 { border-color: #d8b4fe; }
    .text-purple-700 { color: #7c3aed; }

    .bg-orange-50 { background-color: #fff7ed; }
    .border-orange-300 { border-color: #fdba74; }
    .text-orange-700 { color: #c2410c; }

    .bg-gray-50 { background-color: #f9fafb; }
    .border-gray-300 { border-color: #d1d5db; }
    .text-gray-700 { color: #374151; }
</style>