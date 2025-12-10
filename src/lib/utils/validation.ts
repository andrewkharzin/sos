import { z } from 'zod';
import { ITEM_VALIDATION } from '$lib/constants/items';
import type { TablesInsert } from '$lib/types/database.types';

export const itemSchema = z.object({
    title: z.string()
        .min(ITEM_VALIDATION.title.min, `Title must be at least ${ITEM_VALIDATION.title.min} characters`)
        .max(ITEM_VALIDATION.title.max, `Title must not exceed ${ITEM_VALIDATION.title.max} characters`),

    description: z.string()
        .max(ITEM_VALIDATION.description.max, `Description must not exceed ${ITEM_VALIDATION.description.max} characters`)
        .optional()
        .nullable(),

    condition: z.enum(['new', 'used_excellent', 'used_good', 'used_fair', 'refurbished', 'for_parts']),

    quantity: z.number()
        .min(ITEM_VALIDATION.quantity.min, `Quantity must be at least ${ITEM_VALIDATION.quantity.min}`),

    price: z.number()
        .min(ITEM_VALIDATION.price.min, `Price must be at least ${ITEM_VALIDATION.price.min}`)
        .optional()
        .nullable(),

    cost_price: z.number()
        .min(0, 'Cost price must be positive')
        .optional()
        .nullable(),

    original_price: z.number()
        .min(0, 'Original price must be positive')
        .optional()
        .nullable(),

    discount_percent: z.number()
        .min(0, 'Discount percent must be at least 0')
        .max(100, 'Discount percent must not exceed 100')
        .optional()
        .nullable(),

    category_id: z.number().optional().nullable(),
    location_id: z.string().optional().nullable(),
    tags: z.array(z.string()).optional().nullable(),
    images: z.array(z.string()).optional(),
    attributes: z.record(z.any()).optional().nullable(),
    serial_number: z.string().optional().nullable(),
    model: z.string().optional().nullable(),
    brand: z.string().optional().nullable(),
    status: z.enum(['draft', 'active', 'reserved', 'sold', 'archived', 'hidden']),
    visibility: z.enum(['public', 'unlisted', 'private']).optional().nullable(),
    is_negotiable: z.boolean().optional().nullable(),
    allow_offers: z.boolean().optional().nullable(),
    weight_kg: z.number().optional().nullable(),
    shipping_options: z.record(z.any()).optional().nullable()
});

export type ItemFormData = z.infer<typeof itemSchema>;

export function validateItem(data: unknown): { success: boolean; errors?: Record<string, string> } {
    const result = itemSchema.safeParse(data);

    if (!result.success) {
        const errors: Record<string, string> = {};
        result.error.errors.forEach(error => {
            const path = error.path.join('.');
            errors[path] = error.message;
        });
        return { success: false, errors };
    }

    return { success: true };
}

export function formatCurrency(amount: number | null, currency = 'RUB'): string {
    if (amount === null || amount === undefined) return '—';

    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(amount);
}

export function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function calculateDiscountPrice(price: number | null, discountPercent: number | null): number | null {
    if (!price) return null;
    if (!discountPercent || discountPercent <= 0) return price;

    return price * (1 - discountPercent / 100);
}