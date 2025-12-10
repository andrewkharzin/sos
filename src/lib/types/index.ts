// Database schema types based on your SQL schema
export interface Profile {
  id: string;
  username: string;
  full_name?: string;
  avatar_url?: string;
  phone?: string;
  email?: string;
  inventory_prefix: string;
  city?: string;
  region?: string;
  country: string;
  is_verified: boolean;
  verification_level: string;
  seller_rating: number;
  buyer_rating: number;
  total_reviews: number;
  successful_deals: number;
  total_items: number;
  active_items: number;
  settings: Record<string, any>;
  last_seen_at?: string;
  last_login_at?: string;
  joined_at: string;
}

export interface Item {
  id: string;
  user_id: string;
  location_id?: string;
  category_id?: number;
  tags: string[];
  inventory_number?: string;
  title: string;
  slug: string;
  description?: string;
  condition: string;
  attributes: Record<string, any>;
  serial_number?: string;
  model?: string;
  brand?: string;
  images: string[];
  quantity: number;
  reserved_quantity: number;
  cost_price?: number;
  original_price?: number;
  price?: number;
  discount_percent: number;
  status: string;
  visibility: string;
  is_negotiable: boolean;
  allow_offers: boolean;
  for_sale_at?: string;
  sold_at?: string;
  sold_to?: string;
  sold_price?: number;
  views_count: number;
  favorites_count: number;
  requests_count: number;
  weight_kg?: number;
  shipping_options?: Record<string, any>;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  available_quantity: number;
  discount_price?: number;
}

export interface Location {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  location_code: string;
  type: string;
  address: string;
  city: string;
  region?: string;
  postal_code?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  contact_phone?: string;
  contact_email?: string;
  working_hours?: Record<string, any>;
  characteristics?: Record<string, any>;
  is_public: boolean;
  is_active: boolean;
  is_default: boolean;
  allow_pickup: boolean;
  items_count: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  parent_id?: number;
  code?: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image_url?: string;
  attributes_schema?: Record<string, any>;
  is_active: boolean;
  sort_order: number;
  items_count: number;
  created_at: string;
  updated_at: string;
}

// Additional types for the landing page
export interface InventoryStats {
  total_items: number;
  available_items: number;
  locations_count: number;
  categories_count: number;
  total_value: number;
  low_stock_items: number;
}

export interface RecentActivity {
  id: string;
  type: 'movement' | 'count' | 'sale' | 'purchase';
  description: string;
  user: string;
  timestamp: string;
  quantity: number;
}