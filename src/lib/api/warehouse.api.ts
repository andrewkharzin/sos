// src/lib/api/warehouse.api.ts
import { supabase } from '$lib/supabase';
import type { Tables, TablesInsert } from '$lib/types/database.types';

export const WarehouseAPI = {
    // Warehouses
    getWarehouses: async () => {
        const { data, error } = await supabase
            .from('warehouses')
            .select(`
                *,
                location:locations(*)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    getWarehouse: async (id: string) => {
        const { data, error } = await supabase
            .from('warehouses')
            .select(`
                *,
                location:locations(*)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    createWarehouse: async (warehouse: TablesInsert<'warehouses'>) => {
        const { data, error } = await supabase
            .from('warehouses')
            .insert([warehouse])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    updateWarehouse: async (id: string, updates: Partial<Tables<'warehouses'>>) => {
        const { data, error } = await supabase
            .from('warehouses')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    deleteWarehouse: async (id: string) => {
        const { error } = await supabase
            .from('warehouses')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    // Storage Zones
    getStorageZones: async (warehouseId?: string) => {
        let query = supabase
            .from('storage_zones')
            .select(`
                *,
                warehouse:warehouses(*, location:locations(*))
            `)
            .order('sort_order', { ascending: true });

        if (warehouseId) {
            query = query.eq('warehouse_id', warehouseId);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data;
    },

    getStorageZone: async (id: string) => {
        const { data, error } = await supabase
            .from('storage_zones')
            .select(`
                *,
                warehouse:warehouses(*, location:locations(*))
            `)
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    createStorageZone: async (zone: TablesInsert<'storage_zones'>) => {
        const { data, error } = await supabase
            .from('storage_zones')
            .insert([zone])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    updateStorageZone: async (id: string, updates: Partial<Tables<'storage_zones'>>) => {
        const { data, error } = await supabase
            .from('storage_zones')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    deleteStorageZone: async (id: string) => {
        const { error } = await supabase
            .from('storage_zones')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    // Storage Bins
    getStorageBins: async (zoneId?: string) => {
        let query = supabase
            .from('storage_bins')
            .select(`
                *,
                zone:storage_zones(*, warehouse:warehouses(*))
            `)
            .order('code', { ascending: true });

        if (zoneId) {
            query = query.eq('zone_id', zoneId);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data;
    },

    getStorageBin: async (id: string) => {
        const { data, error } = await supabase
            .from('storage_bins')
            .select(`
                *,
                zone:storage_zones(*, warehouse:warehouses(*))
            `)
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    createStorageBin: async (bin: TablesInsert<'storage_bins'>) => {
        const { data, error } = await supabase
            .from('storage_bins')
            .insert([bin])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    updateStorageBin: async (id: string, updates: Partial<Tables<'storage_bins'>>) => {
        const { data, error } = await supabase
            .from('storage_bins')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    deleteStorageBin: async (id: string) => {
        const { error } = await supabase
            .from('storage_bins')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    // Warehouse Statistics
    getWarehouseStats: async (warehouseId: string) => {
        const { data: zones, error: zonesError } = await supabase
            .from('storage_zones')
            .select('id')
            .eq('warehouse_id', warehouseId);

        if (zonesError) throw zonesError;

        const zoneIds = zones.map(z => z.id);

        const { data: bins, error: binsError } = await supabase
            .from('storage_bins')
            .select('id, current_quantity, is_occupied')
            .in('zone_id', zoneIds);

        if (binsError) throw binsError;

        const { data: placements, error: placementsError } = await supabase
            .from('stock_placements')
            .select('quantity')
            .in('bin_id', bins.map(b => b.id));

        if (placementsError) throw placementsError;

        return {
            totalZones: zones.length,
            totalBins: bins.length,
            occupiedBins: bins.filter(b => b.is_occupied).length,
            totalItems: placements.reduce((sum, p) => sum + p.quantity, 0)
        };
    }
};