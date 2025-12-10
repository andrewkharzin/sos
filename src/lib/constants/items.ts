import type { Tables } from '$lib/types/database.types';

export type Item = Tables<'items'>;
export type Category = Tables<'categories'>;
export type Location = Tables<'locations'>;
export type InventoryMovement = Tables<'inventory_movements'>;

// Item condition options
export const ITEM_CONDITIONS = [
    { value: 'new', label: 'New', color: 'green' },
    { value: 'used_excellent', label: 'Used - Excellent', color: 'blue' },
    { value: 'used_good', label: 'Used - Good', color: 'emerald' },
    { value: 'used_fair', label: 'Used - Fair', color: 'yellow' },
    { value: 'refurbished', label: 'Refurbished', color: 'purple' },
    { value: 'for_parts', label: 'For Parts', color: 'red' }
] as const;

// Item status options
export const ITEM_STATUSES = [
    { value: 'draft', label: 'Draft', color: 'gray' },
    { value: 'active', label: 'Active', color: 'green' },
    { value: 'reserved', label: 'Reserved', color: 'blue' },
    { value: 'sold', label: 'Sold', color: 'purple' },
    { value: 'archived', label: 'Archived', color: 'yellow' },
    { value: 'hidden', label: 'Hidden', color: 'red' }
] as const;

// Visibility options
export const VISIBILITY_TYPES = [
    { value: 'public', label: 'Public', icon: 'globe' },
    { value: 'unlisted', label: 'Unlisted', icon: 'link' },
    { value: 'private', label: 'Private', icon: 'lock' }
] as const;

// Location types
export const LOCATION_TYPES = [
    { value: 'home', label: 'Home', icon: 'home' },
    { value: 'warehouse', label: 'Warehouse', icon: 'warehouse' },
    { value: 'store', label: 'Store', icon: 'store' },
    { value: 'office', label: 'Office', icon: 'office' }
] as const;

// Movement types
export const MOVEMENT_TYPES = [
    { value: 'incoming', label: 'Incoming', color: 'green' },
    { value: 'outgoing', label: 'Outgoing', color: 'red' },
    { value: 'transfer', label: 'Transfer', color: 'blue' },
    { value: 'adjustment', label: 'Adjustment', color: 'yellow' },
    { value: 'count_correction', label: 'Count Correction', color: 'purple' }
] as const;

// Default form values
export const DEFAULT_ITEM_VALUES: Partial<TablesInsert<'items'>> = {
    title: '',
    description: '',
    condition: 'used_good',
    quantity: 1,
    reserved_quantity: 0,
    price: null,
    cost_price: null,
    original_price: null,
    discount_percent: 0,
    status: 'draft',
    visibility: 'public',
    is_negotiable: true,
    allow_offers: true,
    tags: [],
    images: [],
    attributes: {},
    shipping_options: {},
    weight_kg: null,
    is_verified: false
};

// Validation constants
export const ITEM_VALIDATION = {
    title: {
        min: 3,
        max: 200
    },
    description: {
        max: 5000
    },
    quantity: {
        min: 0
    },
    price: {
        min: 0
    }
} as const;