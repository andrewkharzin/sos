import { writable } from 'svelte/store';
import { ItemsAPI } from '$lib/api/items.api';
import type { Tables } from '$lib/types/database.types';

type Item = Tables<'items'>;

interface ItemsState {
    items: Item[];
    selectedItem: Item | null;
    loading: boolean;
    error: string | null;
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    filters: {
        status: string | null;
        category_id: number | null;
        location_id: string | null;
        search: string;
    };
    sort: {
        field: string;
        order: 'asc' | 'desc';
    };
}

const initialState: ItemsState = {
    items: [],
    selectedItem: null,
    loading: false,
    error: null,
    pagination: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
    },
    filters: {
        status: null,
        category_id: null,
        location_id: null,
        search: ''
    },
    sort: {
        field: 'created_at',
        order: 'desc'
    }
};

function createItemsStore() {
    const { subscribe, set, update } = writable<ItemsState>(initialState);

    const reset = () => set(initialState);

    const setLoading = (loading: boolean) => {
        update(state => ({ ...state, loading, error: loading ? null : state.error }));
    };

    const setError = (error: string | null) => {
        update(state => ({ ...state, error, loading: false }));
    };

    const setSelectedItem = (item: Item | null) => {
        update(state => ({ ...state, selectedItem: item }));
    };

    const setFilters = (filters: Partial<ItemsState['filters']>) => {
        update(state => ({
            ...state,
            filters: { ...state.filters, ...filters },
            pagination: { ...state.pagination, page: 1 }
        }));
    };

    const setSort = (field: string, order: 'asc' | 'desc') => {
        update(state => ({ ...state, sort: { field, order } }));
    };

    const setPage = (page: number) => {
        update(state => ({ ...state, pagination: { ...state.pagination, page } }));
    };

    // Load items with current filters and pagination
    const loadItems = async () => {
        setLoading(true);
        setError(null);

        try {
            const state = getCurrentState();

            const result = await ItemsAPI.getItems({
                page: state.pagination.page,
                limit: state.pagination.limit,
                status: state.filters.status || undefined,
                category_id: state.filters.category_id || undefined,
                location_id: state.filters.location_id || undefined,
                search: state.filters.search || undefined,
                sortBy: state.sort.field,
                sortOrder: state.sort.order
            });

            update(state => ({
                ...state,
                items: result.items,
                pagination: {
                    ...state.pagination,
                    total: result.total,
                    totalPages: result.totalPages
                },
                loading: false
            }));
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to load items');
            update(state => ({
                ...state,
                items: [],
                loading: false
            }));
        }
    };

    // Load single item
    const loadItem = async (id: string) => {
        setLoading(true);
        setError(null);

        try {
            const item = await ItemsAPI.getItem(id);
            setSelectedItem(item);
            setLoading(false);
            return item;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to load item');
            setLoading(false);
            return null;
        }
    };

    // Create new item
    const createItem = async (itemData: Partial<Item>) => {
        setLoading(true);
        setError(null);

        try {
            const newItem = await ItemsAPI.createItem(itemData as any);

            // Add to items list
            update(state => ({
                ...state,
                items: [newItem, ...state.items].slice(0, state.pagination.limit),
                selectedItem: newItem,
                loading: false
            }));

            return newItem;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to create item');
            setLoading(false);
            throw error;
        }
    };

    // Update existing item
    const updateItem = async (id: string, updates: Partial<Item>) => {
        setLoading(true);
        setError(null);

        try {
            const updatedItem = await ItemsAPI.updateItem(id, updates as any);

            // Update in items list
            update(state => ({
                ...state,
                items: state.items.map(item =>
                    item.id === id ? { ...item, ...updatedItem } : item
                ),
                selectedItem: state.selectedItem?.id === id
                    ? { ...state.selectedItem, ...updatedItem }
                    : state.selectedItem,
                loading: false
            }));

            return updatedItem;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to update item');
            setLoading(false);
            throw error;
        }
    };

    // Delete item
    const deleteItem = async (id: string) => {
        setLoading(true);
        setError(null);

        try {
            await ItemsAPI.deleteItem(id);

            // Remove from items list
            update(state => ({
                ...state,
                items: state.items.filter(item => item.id !== id),
                selectedItem: state.selectedItem?.id === id ? null : state.selectedItem,
                loading: false
            }));
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete item');
            setLoading(false);
            throw error;
        }
    };

    // Delete multiple items
    const deleteItems = async (ids: string[]) => {
        setLoading(true);
        setError(null);

        try {
            await ItemsAPI.deleteItems(ids);

            // Remove from items list
            update(state => ({
                ...state,
                items: state.items.filter(item => !ids.includes(item.id)),
                selectedItem: state.selectedItem && ids.includes(state.selectedItem.id)
                    ? null
                    : state.selectedItem,
                loading: false
            }));
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete items');
            setLoading(false);
            throw error;
        }
    };

    // Get current state (helper for async operations)
    let currentState: ItemsState;
    subscribe(state => { currentState = state; });

    const getCurrentState = () => currentState;

    return {
        subscribe,
        reset,
        setLoading,
        setError,
        setSelectedItem,
        setFilters,
        setSort,
        setPage,
        loadItems,
        loadItem,
        createItem,
        updateItem,
        deleteItem,
        deleteItems
    };
}

export const itemsStore = createItemsStore();