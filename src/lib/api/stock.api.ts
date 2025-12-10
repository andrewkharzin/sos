import { supabase } from '$lib/supabase';
import type { Tables, TablesInsert, TablesUpdate } from '$lib/types/database.types';

type ItemBatch = Tables<'item_batches'>;
type InventoryMovement = Tables<'inventory_movements'>;
type InventoryCount = Tables<'inventory_counts'>;
type InventoryCountItem = Tables<'inventory_count_items'>;
type StockPlacement = Tables<'stock_placements'>;

export class StockAPI {
    // === BATCHES ===

    static async getBatches(options: {
        page?: number;
        limit?: number;
        item_id?: string;
        status?: string;
        search?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    } = {}) {
        const {
            page = 1,
            limit = 20,
            item_id,
            status,
            search,
            sortBy = 'created_at',
            sortOrder = 'desc'
        } = options;

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let query = supabase
            .from('item_batches')
            .select(`
                *,
                item:items (*),
                supplier:profiles (*)
            `, { count: 'exact' })
            .order(sortBy, { ascending: sortOrder === 'asc' })
            .range(from, to);

        if (item_id) {
            query = query.eq('item_id', item_id);
        }

        if (search) {
            query = query.or(`batch_number.ilike.%${search}%,notes.ilike.%${search}%`);
        }

        // Status filtering
        if (status) {
            if (status === 'expired') {
                query = query.lt('expiration_date', new Date().toISOString());
            } else if (status === 'low') {
                query = query.lt('quantity_available', 10);
            } else if (status === 'depleted') {
                query = query.eq('quantity_available', 0);
            }
        }

        const { data, error, count } = await query;

        if (error) throw error;

        return {
            batches: data || [],
            total: count || 0,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        };
    }

    static async getBatch(id: string): Promise<ItemBatch | null> {
        const { data, error } = await supabase
            .from('item_batches')
            .select(`
                *,
                item:items (*),
                supplier:profiles (*),
                placements:stock_placements (
                    *,
                    bin:storage_bins (
                        *,
                        zone:storage_zones (
                            *,
                            warehouse:warehouses (*)
                        )
                    )
                )
            `)
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null;
            throw error;
        }

        return data;
    }

    static async createBatch(batch: TablesInsert<'item_batches'>): Promise<ItemBatch> {
        const { data, error } = await supabase
            .from('item_batches')
            .insert(batch)
            .select(`
                *,
                item:items (*)
            `)
            .single();

        if (error) throw error;

        // Update item quantity
        await this.updateItemQuantity(
            batch.item_id,
            'incoming',
            batch.quantity_received,
            batch.purchase_price || null
        );

        return data;
    }

    static async updateBatch(id: string, updates: TablesUpdate<'item_batches'>): Promise<ItemBatch> {
        const { data, error } = await supabase
            .from('item_batches')
            .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async deleteBatch(id: string): Promise<void> {
        // Get batch first to update item quantity
        const batch = await this.getBatch(id);
        if (!batch) throw new Error('Batch not found');

        const { error } = await supabase
            .from('item_batches')
            .delete()
            .eq('id', id);

        if (error) throw error;

        // Reverse the item quantity update
        await this.updateItemQuantity(
            batch.item_id,
            'outgoing',
            batch.quantity_available || batch.quantity_received,
            batch.purchase_price || null
        );
    }

    // === MOVEMENTS ===

    static async getMovements(options: {
        page?: number;
        limit?: number;
        item_id?: string;
        movement_type?: string;
        date_from?: string;
        date_to?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    } = {}) {
        const {
            page = 1,
            limit = 50,
            item_id,
            movement_type,
            date_from,
            date_to,
            sortBy = 'movement_date',
            sortOrder = 'desc'
        } = options;

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let query = supabase
            .from('inventory_movements')
            .select(`
                *,
                item:items (*),
                location_from:locations!inventory_movements_location_from_id_fkey (*),
                location_to:locations!inventory_movements_location_to_id_fkey (*),
                user:profiles (*)
            `, { count: 'exact' })
            .order(sortBy, { ascending: sortOrder === 'asc' })
            .range(from, to);

        if (item_id) {
            query = query.eq('item_id', item_id);
        }

        if (movement_type) {
            query = query.eq('movement_type', movement_type);
        }

        if (date_from) {
            query = query.gte('movement_date', date_from);
        }

        if (date_to) {
            query = query.lte('movement_date', date_to);
        }

        const { data, error, count } = await query;

        if (error) throw error;

        return {
            movements: data || [],
            total: count || 0,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        };
    }

    static async createMovement(movement: TablesInsert<'inventory_movements'>): Promise<InventoryMovement> {
        // Validate movement
        if (movement.quantity_before === undefined || movement.quantity_after === undefined) {
            throw new Error('Quantity before and after are required');
        }

        const { data, error } = await supabase
            .from('inventory_movements')
            .insert(movement)
            .select(`
                *,
                item:items (*)
            `)
            .single();

        if (error) throw error;

        // Update item quantity
        await this.updateItemQuantity(
            movement.item_id,
            movement.movement_type,
            movement.quantity_after - movement.quantity_before,
            movement.unit_cost || null
        );

        return data;
    }

    // === COUNTS ===

    static async getCounts(options: {
        page?: number;
        limit?: number;
        status?: string;
        location_id?: string;
        date_from?: string;
        date_to?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    } = {}) {
        const {
            page = 1,
            limit = 20,
            status,
            location_id,
            date_from,
            date_to,
            sortBy = 'count_date',
            sortOrder = 'desc'
        } = options;

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let query = supabase
            .from('inventory_counts')
            .select(`
                *,
                location:locations (*),
                user:profiles (*),
                count_items:inventory_count_items (
                    *,
                    item:items (*)
                )
            `, { count: 'exact' })
            .order(sortBy, { ascending: sortOrder === 'asc' })
            .range(from, to);

        if (status) {
            query = query.eq('status', status);
        }

        if (location_id) {
            query = query.eq('location_id', location_id);
        }

        if (date_from) {
            query = query.gte('count_date', date_from);
        }

        if (date_to) {
            query = query.lte('count_date', date_to);
        }

        const { data, error, count } = await query;

        if (error) throw error;

        return {
            counts: data || [],
            total: count || 0,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        };
    }

    static async getCount(id: string): Promise<InventoryCount | null> {
        const { data, error } = await supabase
            .from('inventory_counts')
            .select(`
                *,
                location:locations (*),
                user:profiles (*),
                count_items:inventory_count_items (
                    *,
                    item:items (*),
                    counted_by:profiles (*)
                )
            `)
            .eq('id', id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null;
            throw error;
        }

        return data;
    }

    static async createCount(count: TablesInsert<'inventory_counts'>): Promise<InventoryCount> {
        const { data, error } = await supabase
            .from('inventory_counts')
            .insert(count)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async updateCount(id: string, updates: TablesUpdate<'inventory_counts'>): Promise<InventoryCount> {
        const { data, error } = await supabase
            .from('inventory_counts')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async startCount(id: string): Promise<void> {
        await this.updateCount(id, {
            status: 'in_progress',
            started_at: new Date().toISOString()
        });
    }

    static async completeCount(id: string): Promise<void> {
        const count = await this.getCount(id);
        if (!count) throw new Error('Count not found');

        // Calculate discrepancies and create movements
        const items = count.count_items || [];
        for (const item of items) {
            if (item.counted_quantity !== null && item.counted_quantity !== item.expected_quantity) {
                const discrepancy = item.counted_quantity - item.expected_quantity;

                await this.createMovement({
                    item_id: item.item_id,
                    user_id: count.user_id || 'system',
                    movement_type: 'count_correction',
                    quantity_before: item.expected_quantity,
                    quantity_after: item.counted_quantity,
                    notes: `Inventory count correction - Count #${count.count_number}`,
                    reference_type: 'count',
                    reference_id: id,
                    movement_date: new Date().toISOString()
                } as TablesInsert<'inventory_movements'>);
            }
        }

        await this.updateCount(id, {
            status: 'completed',
            completed_at: new Date().toISOString(),
            counted_items_count: items.length
        });
    }

    static async addCountItem(countId: string, item: TablesInsert<'inventory_count_items'>): Promise<InventoryCountItem> {
        const { data, error } = await supabase
            .from('inventory_count_items')
            .insert({
                ...item,
                count_id: countId
            })
            .select(`
                *,
                item:items (*)
            `)
            .single();

        if (error) throw error;

        // Update count stats
        const count = await this.getCount(countId);
        if (count) {
            await this.updateCount(countId, {
                expected_items_count: (count.expected_items_count || 0) + 1
            });
        }

        return data;
    }

    static async updateCountItem(id: string, updates: TablesUpdate<'inventory_count_items'>): Promise<InventoryCountItem> {
        const { data, error } = await supabase
            .from('inventory_count_items')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // === PLACEMENTS ===

    static async getPlacements(options: {
        page?: number;
        limit?: number;
        batch_id?: string;
        item_id?: string;
        bin_id?: string;
        status?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    } = {}) {
        const {
            page = 1,
            limit = 20,
            batch_id,
            item_id,
            bin_id,
            status,
            sortBy = 'placed_at',
            sortOrder = 'desc'
        } = options;

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let query = supabase
            .from('stock_placements')
            .select(`
                *,
                batch:item_batches (*),
                item:items (*),
                bin:storage_bins (
                    *,
                    zone:storage_zones (
                        *,
                        warehouse:warehouses (*)
                    )
                ),
                placed_by:profiles (*)
            `, { count: 'exact' })
            .order(sortBy, { ascending: sortOrder === 'asc' })
            .range(from, to);

        if (batch_id) {
            query = query.eq('batch_id', batch_id);
        }

        if (item_id) {
            query = query.eq('item_id', item_id);
        }

        if (bin_id) {
            query = query.eq('bin_id', bin_id);
        }

        if (status) {
            query = query.eq('status', status);
        }

        const { data, error, count } = await query;

        if (error) throw error;

        return {
            placements: data || [],
            total: count || 0,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        };
    }

    static async createPlacement(placement: TablesInsert<'stock_placements'>): Promise<StockPlacement> {
        const { data, error } = await supabase
            .from('stock_placements')
            .insert(placement)
            .select(`
                *,
                batch:item_batches (*),
                item:items (*),
                bin:storage_bins (*)
            `)
            .single();

        if (error) throw error;

        // Update bin occupancy
        await this.updateBinOccupancy(placement.bin_id, placement.quantity);

        return data;
    }

    static async updatePlacementStatus(id: string, status: string): Promise<StockPlacement> {
        const { data, error } = await supabase
            .from('stock_placements')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // === STORAGE ===

    static async getBins(options: {
        zone_id?: string;
        is_occupied?: boolean;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    } = {}) {
        const {
            zone_id,
            is_occupied,
            sortBy = 'code',
            sortOrder = 'asc'
        } = options;

        let query = supabase
            .from('storage_bins')
            .select(`
                *,
                zone:storage_zones (*),
                placements:stock_placements (
                    *,
                    item:items (*),
                    batch:item_batches (*)
                )
            `)
            .order(sortBy, { ascending: sortOrder === 'asc' });

        if (zone_id) {
            query = query.eq('zone_id', zone_id);
        }

        if (is_occupied !== undefined) {
            query = query.eq('is_occupied', is_occupied);
        }

        const { data, error } = await query;

        if (error) throw error;
        return data || [];
    }

    static async getZones(warehouse_id?: string) {
        let query = supabase
            .from('storage_zones')
            .select(`
                *,
                warehouse:warehouses (*),
                bins:storage_bins (*)
            `)
            .order('sort_order')
            .order('code');

        if (warehouse_id) {
            query = query.eq('warehouse_id', warehouse_id);
        }

        const { data, error } = await query;

        if (error) throw error;
        return data || [];
    }

    static async getWarehouses() {
        const { data, error } = await supabase
            .from('warehouses')
            .select(`
                *,
                location:locations (*),
                manager:profiles (*),
                zones:storage_zones (*)
            `)
            .eq('is_active', true)
            .order('code');

        if (error) throw error;
        return data || [];
    }

    // === STOCK REPORTS ===

    static async getStockReport(options: {
        location_id?: string;
        category_id?: number;
        low_stock_only?: boolean;
        expired_only?: boolean;
    } = {}) {
        const { location_id, category_id, low_stock_only, expired_only } = options;

        let query = supabase
            .from('items')
            .select(`
                *,
                category:categories (*),
                location:locations (*),
                batches:item_batches (*),
                placements:stock_placements (
                    *,
                    bin:storage_bins (*)
                )
            `)
            .is('deleted_at', null)
            .order('title');

        if (location_id) {
            query = query.eq('location_id', location_id);
        }

        if (category_id) {
            query = query.eq('category_id', category_id);
        }

        if (low_stock_only) {
            query = query.lt('available_quantity', 10);
        }

        const { data, error } = await query;

        if (error) throw error;

        // Filter expired batches if needed
        let items = data || [];
        if (expired_only) {
            items = items.filter(item => {
                const batches = item.batches || [];
                return batches.some(batch =>
                    batch.expiration_date && new Date(batch.expiration_date) < new Date()
                );
            });
        }

        return items;
    }

    static async getStockSummary() {
        // Get total items and value
        const { data: items, error: itemsError } = await supabase
            .from('items')
            .select('quantity, price, cost_price, available_quantity')
            .is('deleted_at', null);

        if (itemsError) throw itemsError;

        let totalItems = 0;
        let totalValue = 0;
        let totalCost = 0;
        let lowStockItems = 0;
        let outOfStockItems = 0;

        items?.forEach(item => {
            totalItems += item.quantity || 0;

            if (item.price && item.quantity) {
                totalValue += item.price * item.quantity;
            }

            if (item.cost_price && item.quantity) {
                totalCost += item.cost_price * item.quantity;
            }

            if (item.available_quantity === 0) {
                outOfStockItems++;
            } else if (item.available_quantity && item.available_quantity < 10) {
                lowStockItems++;
            }
        });

        // Get expired batches
        const { data: expiredBatches, error: batchesError } = await supabase
            .from('item_batches')
            .select('quantity_available')
            .lt('expiration_date', new Date().toISOString())
            .gt('quantity_available', 0);

        if (batchesError) throw batchesError;

        const expiredStock = expiredBatches?.reduce((sum, batch) =>
            sum + (batch.quantity_available || 0), 0) || 0;

        return {
            totalItems,
            totalValue,
            totalCost,
            lowStockItems,
            outOfStockItems,
            expiredStock,
            profitMargin: totalValue > 0 ? ((totalValue - totalCost) / totalValue * 100).toFixed(2) : '0.00'
        };
    }

    // === HELPER METHODS ===

    private static async updateItemQuantity(
        itemId: string,
        movementType: string,
        quantityChange: number,
        unitCost: number | null
    ): Promise<void> {
        const item = await this.getItem(itemId);
        if (!item) throw new Error('Item not found');

        let newQuantity = item.quantity;
        let newReserved = item.reserved_quantity || 0;

        switch (movementType) {
            case 'incoming':
                newQuantity += quantityChange;
                break;
            case 'outgoing':
                newQuantity = Math.max(0, newQuantity - quantityChange);
                if (newReserved > 0) {
                    newReserved = Math.max(0, newReserved - Math.min(quantityChange, newReserved));
                }
                break;
            case 'transfer':
            case 'adjustment':
            case 'count_correction':
                newQuantity = quantityChange;
                break;
        }

        // Update item
        const { error } = await supabase
            .from('items')
            .update({
                quantity: newQuantity,
                reserved_quantity: newReserved,
                updated_at: new Date().toISOString()
            })
            .eq('id', itemId);

        if (error) throw error;
    }

    private static async updateBinOccupancy(binId: string, quantity: number): Promise<void> {
        const { data: bin, error: fetchError } = await supabase
            .from('storage_bins')
            .select('current_quantity')
            .eq('id', binId)
            .single();

        if (fetchError) throw fetchError;

        const newQuantity = (bin?.current_quantity || 0) + quantity;
        const isOccupied = newQuantity > 0;

        const { error } = await supabase
            .from('storage_bins')
            .update({
                current_quantity: newQuantity,
                is_occupied: isOccupied,
                updated_at: new Date().toISOString()
            })
            .eq('id', binId);

        if (error) throw error;
    }

    private static async getItem(itemId: string): Promise<Tables<'items'> | null> {
        const { data, error } = await supabase
            .from('items')
            .select('*')
            .eq('id', itemId)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null;
            throw error;
        }

        return data;
    }
}