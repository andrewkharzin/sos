import { supabase } from '$lib/supabase';
import type { Tables, TablesInsert, TablesUpdate } from '$lib/types/database.types';

type Item = Tables<'items'>;
type ItemInsert = TablesInsert<'items'>;
type ItemUpdate = TablesUpdate<'items'>;

export class ItemsAPI {
    // Get all items with optional filters
    static async getItems(options: {
        page?: number;
        limit?: number;
        status?: string;
        category_id?: number;
        location_id?: string;
        search?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    } = {}) {
        const {
            page = 1,
            limit = 20,
            status,
            category_id,
            location_id,
            search,
            sortBy = 'created_at',
            sortOrder = 'desc'
        } = options;

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        let query = supabase
            .from('items')
            .select(`
                *,
                category:categories (*),
                location:locations (*),
                user:profiles (*)
            `, { count: 'exact' })
            .is('deleted_at', null)
            .order(sortBy, { ascending: sortOrder === 'asc' })
            .range(from, to);

        // Apply filters
        if (status) {
            query = query.eq('status', status);
        }

        if (category_id) {
            query = query.eq('category_id', category_id);
        }

        if (location_id) {
            query = query.eq('location_id', location_id);
        }

        if (search) {
            query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,serial_number.ilike.%${search}%`);
        }

        const { data, error, count } = await query;

        if (error) throw error;

        return {
            items: data || [],
            total: count || 0,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        };
    }

    // Get single item by ID
    static async getItem(id: string): Promise<Item | null> {
        const { data, error } = await supabase
            .from('items')
            .select(`
                *,
                category:categories (*),
                location:locations (*),
                user:profiles (*)
            `)
            .eq('id', id)
            .is('deleted_at', null)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null;
            throw error;
        }

        return data;
    }

    // Create new item
    static async createItem(item: ItemInsert): Promise<Item> {
        // Generate slug if not provided
        const itemData = {
            ...item,
            slug: item.slug || await this.generateUniqueSlug(item.title)
        };

        const { data, error } = await supabase
            .from('items')
            .insert(itemData)
            .select()
            .single();

        if (error) throw error;

        // If auto-numbering is enabled, generate inventory number
        if (!item.inventory_number) {
            await this.generateInventoryNumber(data.id);
        }

        return data;
    }

    // Update existing item
    static async updateItem(id: string, updates: ItemUpdate): Promise<Item> {
        const { data, error } = await supabase
            .from('items')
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

    // Delete item (soft delete)
    static async deleteItem(id: string): Promise<void> {
        const { error } = await supabase
            .from('items')
            .update({
                deleted_at: new Date().toISOString(),
                status: 'archived'
            })
            .eq('id', id);

        if (error) throw error;
    }

    // Bulk delete items
    static async deleteItems(ids: string[]): Promise<void> {
        const { error } = await supabase
            .from('items')
            .update({
                deleted_at: new Date().toISOString(),
                status: 'archived'
            })
            .in('id', ids);

        if (error) throw error;
    }

    // Get item statistics
    static async getStats(userId?: string): Promise<{
        total: number;
        active: number;
        draft: number;
        reserved: number;
        sold: number;
        totalValue: number;
        lowStock: number;
    }> {
        let query = supabase
            .from('items')
            .select('status, quantity, price, available_quantity')
            .is('deleted_at', null);

        if (userId) {
            query = query.eq('user_id', userId);
        }

        const { data, error } = await query;

        if (error) throw error;

        const stats = {
            total: 0,
            active: 0,
            draft: 0,
            reserved: 0,
            sold: 0,
            totalValue: 0,
            lowStock: 0
        };

        data?.forEach(item => {
            stats.total++;

            switch (item.status) {
                case 'active': stats.active++; break;
                case 'draft': stats.draft++; break;
                case 'reserved': stats.reserved++; break;
                case 'sold': stats.sold++; break;
            }

            if (item.price && item.quantity) {
                stats.totalValue += item.price * item.quantity;
            }

            if (item.available_quantity && item.available_quantity <= 5) {
                stats.lowStock++;
            }
        });

        return stats;
    }

    // Get item movements/history
    static async getMovements(itemId: string, options: {
        page?: number;
        limit?: number;
    } = {}) {
        const { page = 1, limit = 50 } = options;
        const from = (page - 1) * limit;
        const to = from + limit - 1;

        const { data, error, count } = await supabase
            .from('inventory_movements')
            .select(`
                *,
                location_from:locations!inventory_movements_location_from_id_fkey (*),
                location_to:locations!inventory_movements_location_to_id_fkey (*),
                user:profiles (*)
            `, { count: 'exact' })
            .eq('item_id', itemId)
            .order('movement_date', { ascending: false })
            .range(from, to);

        if (error) throw error;

        return {
            movements: data || [],
            total: count || 0,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        };
    }

    // Add inventory movement
    static async addMovement(movement: TablesInsert<'inventory_movements'>) {
        const { data, error } = await supabase
            .from('inventory_movements')
            .insert(movement)
            .select()
            .single();

        if (error) throw error;

        // Update item quantity
        await this.updateItemQuantity(
            movement.item_id,
            movement.quantity_after,
            movement.movement_type
        );

        return data;
    }

    // Update item quantity
    private static async updateItemQuantity(itemId: string, newQuantity: number, movementType: string) {
        const item = await this.getItem(itemId);
        if (!item) throw new Error('Item not found');

        const updates: ItemUpdate = {
            quantity: newQuantity
        };

        // Adjust reserved quantity for outgoing items
        if (movementType === 'outgoing' && item.reserved_quantity && item.reserved_quantity > 0) {
            updates.reserved_quantity = Math.max(0, item.reserved_quantity - 1);
        }

        await this.updateItem(itemId, updates);
    }

    // Generate unique slug
    private static async generateUniqueSlug(title: string): Promise<string> {
        const baseSlug = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

        let slug = baseSlug;
        let counter = 1;

        while (true) {
            const { data } = await supabase
                .from('items')
                .select('id')
                .eq('slug', slug)
                .single();

            if (!data) break;

            slug = `${baseSlug}-${counter}`;
            counter++;
        }

        return slug;
    }

    // Generate inventory number
    private static async generateInventoryNumber(itemId: string): Promise<void> {
        const { data, error } = await supabase.rpc('generate_inventory_number', {
            p_item_id: itemId
        });

        if (error) {
            console.warn('Failed to generate inventory number:', error);
            return;
        }

        // Update item with generated number
        await supabase
            .from('items')
            .update({ inventory_number: data })
            .eq('id', itemId);
    }

    // Get categories
    static async getCategories() {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .eq('is_active', true)
            .order('sort_order')
            .order('name');

        if (error) throw error;
        return data || [];
    }

    // Get locations
    static async getLocations(userId?: string) {
        let query = supabase
            .from('locations')
            .select('*')
            .eq('is_active', true)
            .order('name');

        if (userId) {
            query = query.eq('user_id', userId);
        }

        const { data, error } = await query;

        if (error) throw error;
        return data || [];
    }
}