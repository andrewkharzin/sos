import type { Tables } from '$lib/types/database.types';

// Re-export types for convenience
export type ItemBatch = Tables<'item_batches'>;
export type InventoryMovement = Tables<'inventory_movements'>;
export type InventoryCount = Tables<'inventory_counts'>;
export type InventoryCountItem = Tables<'inventory_count_items'>;
export type StockPlacement = Tables<'stock_placements'>;
export type StorageBin = Tables<'storage_bins'>;
export type StorageZone = Tables<'storage_zones'>;
export type Warehouse = Tables<'warehouses'>;
export type Item = Tables<'items'>;
export type Location = Tables<'locations'>;

// Movement types
export const MOVEMENT_TYPES = [
    { value: 'incoming', label: 'Incoming', color: 'green', icon: 'arrow-down' },
    { value: 'outgoing', label: 'Outgoing', color: 'red', icon: 'arrow-up' },
    { value: 'transfer', label: 'Transfer', color: 'blue', icon: 'arrow-right' },
    { value: 'adjustment', label: 'Adjustment', color: 'yellow', icon: 'adjust' },
    { value: 'count_correction', label: 'Count Correction', color: 'purple', icon: 'calculator' },
    { value: 'damaged', label: 'Damaged', color: 'orange', icon: 'ban' },
    { value: 'expired', label: 'Expired', color: 'gray', icon: 'clock' }
] as const;

// Count statuses
export const COUNT_STATUSES = [
    { value: 'draft', label: 'Draft', color: 'gray' },
    { value: 'in_progress', label: 'In Progress', color: 'blue' },
    { value: 'completed', label: 'Completed', color: 'green' },
    { value: 'cancelled', label: 'Cancelled', color: 'red' }
] as const;

// Batch status helpers
export function getBatchStatus(batch: ItemBatch): {
    status: 'active' | 'expired' | 'low' | 'depleted';
    label: string;
    color: string;
} {
    if (batch.quantity_available <= 0) {
        return { status: 'depleted', label: 'Depleted', color: 'red' };
    }

    if (batch.expiration_date && new Date(batch.expiration_date) < new Date()) {
        return { status: 'expired', label: 'Expired', color: 'orange' };
    }

    if (batch.quantity_available < (batch.quantity_received * 0.2)) {
        return { status: 'low', label: 'Low Stock', color: 'yellow' };
    }

    return { status: 'active', label: 'Active', color: 'green' };
}

// Placement statuses
export const PLACEMENT_STATUSES = [
    { value: 'active', label: 'Active', color: 'green' },
    { value: 'reserved', label: 'Reserved', color: 'blue' },
    { value: 'moved', label: 'Moved', color: 'yellow' },
    { value: 'depleted', label: 'Depleted', color: 'red' }
] as const;

// Stock levels
export const STOCK_LEVELS = [
    { level: 'out_of_stock', label: 'Out of Stock', color: 'red', threshold: 0 },
    { level: 'low_stock', label: 'Low Stock', color: 'yellow', threshold: 10 },
    { level: 'medium_stock', label: 'Medium Stock', color: 'blue', threshold: 30 },
    { level: 'high_stock', label: 'High Stock', color: 'green', threshold: 50 }
] as const;

// Bin types
export const BIN_TYPES = [
    { value: 'pallet', label: 'Pallet', icon: 'pallet' },
    { value: 'shelf', label: 'Shelf', icon: 'shelf' },
    { value: 'box', label: 'Box', icon: 'box' },
    { value: 'floor', label: 'Floor', icon: 'floor' }
] as const;

// Zone types
export const ZONE_TYPES = [
    { value: 'bulk', label: 'Bulk Storage', icon: 'warehouse' },
    { value: 'rack', label: 'Rack Storage', icon: 'rack' },
    { value: 'shelf', label: 'Shelf Storage', icon: 'shelf' },
    { value: 'bin', label: 'Bin Storage', icon: 'box' },
    { value: 'cold', label: 'Cold Storage', icon: 'snowflake' },
    { value: 'hazardous', label: 'Hazardous', icon: 'warning' }
] as const;

// Warehouse types
export const WAREHOUSE_TYPES = [
    { value: 'main', label: 'Main Warehouse', icon: 'warehouse' },
    { value: 'reserve', label: 'Reserve Warehouse', icon: 'archive' },
    { value: 'retail', label: 'Retail Warehouse', icon: 'store' },
    { value: 'wholesale', label: 'Wholesale Warehouse', icon: 'truck' }
] as const;

// Reference types for movements
export const REFERENCE_TYPES = [
    { value: 'order', label: 'Order' },
    { value: 'transfer', label: 'Transfer' },
    { value: 'adjustment', label: 'Adjustment' },
    { value: 'count', label: 'Inventory Count' },
    { value: 'return', label: 'Return' },
    { value: 'damage', label: 'Damage' },
    { value: 'expiration', label: 'Expiration' }
] as const;