import { writable } from 'svelte/store';
import type { Database } from '../../../types/index.ts';

export type Item = Database['public']['Tables']['items']['Row'];

export const itemsStore = writable<Item[]>([]);
