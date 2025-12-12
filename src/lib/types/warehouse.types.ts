// src/lib/types/warehouse.types.ts
export const WAREHOUSE_TYPES = [
    { value: 'main', label: 'Main Warehouse', color: 'blue' },
    { value: 'reserve', label: 'Reserve Warehouse', color: 'green' },
    { value: 'retail', label: 'Retail Warehouse', color: 'purple' },
    { value: 'wholesale', label: 'Wholesale Warehouse', color: 'orange' }
] as const;

export const ZONE_TYPES = [
    { value: 'bulk', label: 'Bulk Storage', color: 'blue' },
    { value: 'rack', label: 'Rack Storage', color: 'green' },
    { value: 'shelf', label: 'Shelf Storage', color: 'yellow' },
    { value: 'bin', label: 'Bin Storage', color: 'purple' },
    { value: 'cold', label: 'Cold Storage', color: 'teal' },
    { value: 'hazardous', label: 'Hazardous Storage', color: 'red' }
] as const;

export const BIN_TYPES = [
    { value: 'pallet', label: 'Pallet', color: 'blue' },
    { value: 'shelf', label: 'Shelf', color: 'green' },
    { value: 'box', label: 'Box', color: 'yellow' },
    { value: 'floor', label: 'Floor', color: 'gray' }
] as const;

export const BIN_STATUSES = [
    { value: 'active', label: 'Active', color: 'green' },
    { value: 'reserved', label: 'Reserved', color: 'yellow' },
    { value: 'moved', label: 'Moved', color: 'blue' },
    { value: 'depleted', label: 'Depleted', color: 'red' }
] as const;