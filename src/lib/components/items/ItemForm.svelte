<script lang="ts">
    import { onMount } from 'svelte';
    import { ItemsAPI } from '$lib/api/items.api';
    import { validateItem, generateSlug } from '$lib/utils/validation';
    import { DEFAULT_ITEM_VALUES, ITEM_CONDITIONS, ITEM_STATUSES, VISIBILITY_TYPES } from '$lib/constants/items';
    import type { Tables, TablesInsert } from '$lib/types/database.types';


    // Use $props() with explicit types
    let props = $props<{
        itemId?: string | null;
        onSave?: (item: Tables<'items'>) => void;
        onCancel?: () => void;
    }>();

    // Destructure with defaults
    let {
        itemId = null,
        onSave = () => {},
        onCancel = () => {}
    } = props;
    // Form state
    let formData = $state<TablesInsert<'items'>>({ ...DEFAULT_ITEM_VALUES } as any);
    let loading = $state(false);
    let saving = $state(false);
    let error = $state<string | null>(null);
    let validationErrors = $state<Record<string, string>>({});

    // Options
    let categories = $state<Tables<'categories'>[]>([]);
    let locations = $state<Tables<'locations'>[]>([]);

    // Initialize form
    onMount(async () => {
        loading = true;

        try {
            // Load categories and locations
            [categories, locations] = await Promise.all([
                ItemsAPI.getCategories(),
                ItemsAPI.getLocations()
            ]);

            // Load item if editing
            if (itemId) {
                const item = await ItemsAPI.getItem(itemId);
                if (item) {
                    formData = { ...item } as any;
                }
            }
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
        const validation = validateItem(formData);
        if (!validation.success) {
            validationErrors = validation.errors || {};
            return;
        }

        saving = true;
        validationErrors = {};

        try {
            let savedItem: Tables<'items'>;

            // Ensure required fields
            const itemData = {
                ...formData,
                slug: formData.slug || generateSlug(formData.title),
                user_id: formData.user_id || (await getCurrentUser()).id
            };

            if (itemId) {
                // Update existing item
                savedItem = await ItemsAPI.updateItem(itemId, itemData);
            } else {
                // Create new item
                savedItem = await ItemsAPI.createItem(itemData);
            }

            onSave(savedItem);
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to save item';
        } finally {
            saving = false;
        }
    }

    // Handle field change
    function handleChange(field: keyof typeof formData, value: any) {
        formData = { ...formData, [field]: value };

        // Clear validation error for this field
        if (validationErrors[field]) {
            delete validationErrors[field];
        }

        // Auto-generate slug from title
        if (field === 'title' && !itemId) {
            formData.slug = generateSlug(value);
        }

        // Calculate discount price
        if ((field === 'price' || field === 'discount_percent') && formData.price) {
            const discountPercent = formData.discount_percent || 0;
            formData.discount_price = discountPercent > 0
                ? formData.price * (1 - discountPercent / 100)
                : formData.price;
        }
    }

    // Handle tags
    function handleTagsChange(tagsString: string) {
        const tags = tagsString.split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);
        handleChange('tags', tags);
    }

    // Get current user (simplified)
    async function getCurrentUser() {
        // In a real app, get from auth store
        return { id: 'current-user-id' };
    }

    // Format tags for display
    function getTagsString() {
        return (formData.tags || []).join(', ');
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
            <h3 class="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Title -->
                <div class="md:col-span-2">
                    <label for="title" class="block text-sm font-medium text-gray-700 mb-1">
                        Title *
                    </label>
                    <input
                        type="text"
                        id="title"
                        bind:value={formData.title}
                        on:input={(e) => handleChange('title', e.target.value)}
                        class="w-full px-3 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500 {validationErrors.title ? 'border-red-300' : 'border-gray-300'}"
                        required
                    />
                    {#if validationErrors.title}
                        <p class="mt-1 text-sm text-red-600">{validationErrors.title}</p>
                    {/if}
                </div>

                <!-- Slug -->
                <div>
                    <label for="slug" class="block text-sm font-medium text-gray-700 mb-1">
                        URL Slug
                    </label>
                    <input
                        type="text"
                        id="slug"
                        bind:value={formData.slug}
                        on:input={(e) => handleChange('slug', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="auto-generated"
                    />
                </div>

                <!-- Inventory Number -->
                <div>
                    <label for="inventory_number" class="block text-sm font-medium text-gray-700 mb-1">
                        Inventory Number
                    </label>
                    <input
                        type="text"
                        id="inventory_number"
                        bind:value={formData.inventory_number}
                        on:input={(e) => handleChange('inventory_number', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Auto-generated"
                    />
                </div>

                <!-- Description -->
                <div class="md:col-span-2">
                    <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
                        Description
                    </label>
                    <textarea
                        id="description"
                        bind:value={formData.description}
                        on:input={(e) => handleChange('description', e.target.value)}
                        rows={4}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    ></textarea>
                </div>
            </div>
        </div>

        <!-- Categories & Locations -->
        <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Categories & Locations</h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Category -->
                <div>
                    <label for="category_id" class="block text-sm font-medium text-gray-700 mb-1">
                        Category
                    </label>
                    <select
                        id="category_id"
                        bind:value={formData.category_id}
                        on:change={(e) => handleChange('category_id', e.target.value ? parseInt(e.target.value) : null)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">No Category</option>
                        {#each categories as category}
                            <option value={category.id}>{category.name}</option>
                        {/each}
                    </select>
                </div>

                <!-- Location -->
                <div>
                    <label for="location_id" class="block text-sm font-medium text-gray-700 mb-1">
                        Location
                    </label>
                    <select
                        id="location_id"
                        bind:value={formData.location_id}
                        on:change={(e) => handleChange('location_id', e.target.value || null)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">No Location</option>
                        {#each locations as location}
                            <option value={location.id}>{location.name}</option>
                        {/each}
                    </select>
                </div>
            </div>
        </div>

        <!-- Item Details -->
        <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Item Details</h3>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <!-- Condition -->
                <div>
                    <label for="condition" class="block text-sm font-medium text-gray-700 mb-1">
                        Condition *
                    </label>
                    <select
                        id="condition"
                        bind:value={formData.condition}
                        on:change={(e) => handleChange('condition', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    >
                        {#each ITEM_CONDITIONS as condition}
                            <option value={condition.value}>{condition.label}</option>
                        {/each}
                    </select>
                </div>

                <!-- Quantity -->
                <div>
                    <label for="quantity" class="block text-sm font-medium text-gray-700 mb-1">
                        Quantity *
                    </label>
                    <input
                        type="number"
                        id="quantity"
                        bind:value={formData.quantity}
                        on:input={(e) => handleChange('quantity', parseInt(e.target.value) || 0)}
                        min="0"
                        class="w-full px-3 py-2 border {validationErrors.quantity ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    />
                    {#if validationErrors.quantity}
                        <p class="mt-1 text-sm text-red-600">{validationErrors.quantity}</p>
                    {/if}
                </div>

                <!-- Status -->
                <div>
                    <label for="status" class="block text-sm font-medium text-gray-700 mb-1">
                        Status *
                    </label>
                    <select
                        id="status"
                        bind:value={formData.status}
                        on:change={(e) => handleChange('status', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        required
                    >
                        {#each ITEM_STATUSES as status}
                            <option value={status.value}>{status.label}</option>
                        {/each}
                    </select>
                </div>

                <!-- Brand -->
                <div>
                    <label for="brand" class="block text-sm font-medium text-gray-700 mb-1">
                        Brand
                    </label>
                    <input
                        type="text"
                        id="brand"
                        bind:value={formData.brand}
                        on:input={(e) => handleChange('brand', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <!-- Model -->
                <div>
                    <label for="model" class="block text-sm font-medium text-gray-700 mb-1">
                        Model
                    </label>
                    <input
                        type="text"
                        id="model"
                        bind:value={formData.model}
                        on:input={(e) => handleChange('model', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <!-- Serial Number -->
                <div>
                    <label for="serial_number" class="block text-sm font-medium text-gray-700 mb-1">
                        Serial Number
                    </label>
                    <input
                        type="text"
                        id="serial_number"
                        bind:value={formData.serial_number}
                        on:input={(e) => handleChange('serial_number', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <!-- Tags -->
                <div class="md:col-span-3">
                    <label for="tags" class="block text-sm font-medium text-gray-700 mb-1">
                        Tags (comma separated)
                    </label>
                    <input
                        type="text"
                        id="tags"
                        value={getTagsString()}
                        on:input={(e) => handleTagsChange(e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        placeholder="electronics, computer, laptop"
                    />
                </div>
            </div>
        </div>

        <!-- Pricing -->
        <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Pricing</h3>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <!-- Price -->
                <div>
                    <label for="price" class="block text-sm font-medium text-gray-700 mb-1">
                        Selling Price
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span class="text-gray-500">₽</span>
                        </div>
                        <input
                            type="number"
                            id="price"
                            bind:value={formData.price}
                            on:input={(e) => handleChange('price', e.target.value ? parseFloat(e.target.value) : null)}
                            min="0"
                            step="0.01"
                            class="pl-7 w-full px-3 py-2 border {validationErrors.price ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    {#if validationErrors.price}
                        <p class="mt-1 text-sm text-red-600">{validationErrors.price}</p>
                    {/if}
                </div>

                <!-- Cost Price -->
                <div>
                    <label for="cost_price" class="block text-sm font-medium text-gray-700 mb-1">
                        Cost Price
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span class="text-gray-500">₽</span>
                        </div>
                        <input
                            type="number"
                            id="cost_price"
                            bind:value={formData.cost_price}
                            on:input={(e) => handleChange('cost_price', e.target.value ? parseFloat(e.target.value) : null)}
                            min="0"
                            step="0.01"
                            class="pl-7 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>

                <!-- Original Price -->
                <div>
                    <label for="original_price" class="block text-sm font-medium text-gray-700 mb-1">
                        Original Price
                    </label>
                    <div class="relative">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span class="text-gray-500">₽</span>
                        </div>
                        <input
                            type="number"
                            id="original_price"
                            bind:value={formData.original_price}
                            on:input={(e) => handleChange('original_price', e.target.value ? parseFloat(e.target.value) : null)}
                            min="0"
                            step="0.01"
                            class="pl-7 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>

                <!-- Discount -->
                <div>
                    <label for="discount_percent" class="block text-sm font-medium text-gray-700 mb-1">
                        Discount (%)
                    </label>
                    <input
                        type="number"
                        id="discount_percent"
                        bind:value={formData.discount_percent}
                        on:input={(e) => handleChange('discount_percent', e.target.value ? parseFloat(e.target.value) : 0)}
                        min="0"
                        max="100"
                        step="1"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <!-- Discount Price -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">
                        Discount Price
                    </label>
                    <div class="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                        <span class="font-medium">
                            {formData.discount_price ? `₽${formData.discount_price.toFixed(2)}` : '—'}
                        </span>
                    </div>
                </div>

                <!-- Visibility -->
                <div>
                    <label for="visibility" class="block text-sm font-medium text-gray-700 mb-1">
                        Visibility
                    </label>
                    <select
                        id="visibility"
                        bind:value={formData.visibility}
                        on:change={(e) => handleChange('visibility', e.target.value)}
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    >
                        {#each VISIBILITY_TYPES as visibility}
                            <option value={visibility.value}>{visibility.label}</option>
                        {/each}
                    </select>
                </div>

                <!-- Negotiable -->
                <div class="flex items-center space-x-3">
                    <input
                        type="checkbox"
                        id="is_negotiable"
                        checked={formData.is_negotiable}
                        on:change={(e) => handleChange('is_negotiable', e.target.checked)}
                        class="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <label for="is_negotiable" class="text-sm font-medium text-gray-700">
                        Price is negotiable
                    </label>
                </div>

                <!-- Allow Offers -->
                <div class="flex items-center space-x-3">
                    <input
                        type="checkbox"
                        id="allow_offers"
                        checked={formData.allow_offers}
                        on:change={(e) => handleChange('allow_offers', e.target.checked)}
                        class="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <label for="allow_offers" class="text-sm font-medium text-gray-700">
                        Allow offers
                    </label>
                </div>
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
                        Saving...
                    </span>
                {:else}
                    {itemId ? 'Update Item' : 'Create Item'}
                {/if}
            </button>
        </div>
    {/if}
</form>