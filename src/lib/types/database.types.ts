export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      buyer_requests: {
        Row: {
          buyer_id: string
          contact_info: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          message: string | null
          preferred_contact: string
          responded_at: string | null
          response_price: number | null
          seller_response: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          buyer_id: string
          contact_info?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          message?: string | null
          preferred_contact?: string
          responded_at?: string | null
          response_price?: number | null
          seller_response?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          buyer_id?: string
          contact_info?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          message?: string | null
          preferred_contact?: string
          responded_at?: string | null
          response_price?: number | null
          seller_response?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buyer_requests_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "buyer_requests_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          attributes_schema: Json | null
          code: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: number
          image_url: string | null
          is_active: boolean | null
          items_count: number | null
          name: string
          parent_id: number | null
          slug: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          attributes_schema?: Json | null
          code?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          items_count?: number | null
          name: string
          parent_id?: number | null
          slug: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          attributes_schema?: Json | null
          code?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          items_count?: number | null
          name?: string
          parent_id?: number | null
          slug?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string | null
          id: string
          item_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          item_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "favorites_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_count_items: {
        Row: {
          count_id: string
          counted_at: string | null
          counted_by: string | null
          counted_quantity: number | null
          expected_quantity: number
          id: string
          item_id: string
          notes: string | null
        }
        Insert: {
          count_id: string
          counted_at?: string | null
          counted_by?: string | null
          counted_quantity?: number | null
          expected_quantity: number
          id?: string
          item_id: string
          notes?: string | null
        }
        Update: {
          count_id?: string
          counted_at?: string | null
          counted_by?: string | null
          counted_quantity?: number | null
          expected_quantity?: number
          id?: string
          item_id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_count_items_count_id_fkey"
            columns: ["count_id"]
            isOneToOne: false
            referencedRelation: "inventory_counts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_counted_by_fkey"
            columns: ["counted_by"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "inventory_count_items_counted_by_fkey"
            columns: ["counted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "inventory_count_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_counts: {
        Row: {
          completed_at: string | null
          count_date: string
          count_number: number
          counted_items_count: number | null
          created_at: string | null
          expected_items_count: number | null
          id: string
          location_id: string | null
          notes: string | null
          started_at: string | null
          status: string
          user_id: string | null
        }
        Insert: {
          completed_at?: string | null
          count_date?: string
          count_number?: number
          counted_items_count?: number | null
          created_at?: string | null
          expected_items_count?: number | null
          id?: string
          location_id?: string | null
          notes?: string | null
          started_at?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          completed_at?: string | null
          count_date?: string
          count_number?: number
          counted_items_count?: number | null
          created_at?: string | null
          expected_items_count?: number | null
          id?: string
          location_id?: string | null
          notes?: string | null
          started_at?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_counts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_counts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "inventory_counts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          id: string
          item_id: string
          location_from_id: string | null
          location_to_id: string | null
          movement_date: string | null
          movement_type: string
          notes: string | null
          quantity_after: number
          quantity_before: number
          recorded_at: string | null
          reference_id: string | null
          reference_type: string | null
          unit_cost: number | null
          unit_price: number | null
          user_id: string
        }
        Insert: {
          id?: string
          item_id: string
          location_from_id?: string | null
          location_to_id?: string | null
          movement_date?: string | null
          movement_type: string
          notes?: string | null
          quantity_after: number
          quantity_before: number
          recorded_at?: string | null
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number | null
          unit_price?: number | null
          user_id: string
        }
        Update: {
          id?: string
          item_id?: string
          location_from_id?: string | null
          location_to_id?: string | null
          movement_date?: string | null
          movement_type?: string
          notes?: string | null
          quantity_after?: number
          quantity_before?: number
          recorded_at?: string | null
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number | null
          unit_price?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_location_from_id_fkey"
            columns: ["location_from_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_location_to_id_fkey"
            columns: ["location_to_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "inventory_movements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      item_batches: {
        Row: {
          batch_number: string
          created_at: string | null
          customs_data: Json | null
          expiration_date: string | null
          id: string
          item_id: string
          manufacturing_date: string | null
          notes: string | null
          purchase_price: number | null
          quantity_available: number | null
          quantity_received: number
          quantity_reserved: number | null
          quantity_sold: number | null
          received_date: string
          storage_conditions: string | null
          supplier_id: string | null
        }
        Insert: {
          batch_number: string
          created_at?: string | null
          customs_data?: Json | null
          expiration_date?: string | null
          id?: string
          item_id: string
          manufacturing_date?: string | null
          notes?: string | null
          purchase_price?: number | null
          quantity_available?: number | null
          quantity_received: number
          quantity_reserved?: number | null
          quantity_sold?: number | null
          received_date: string
          storage_conditions?: string | null
          supplier_id?: string | null
        }
        Update: {
          batch_number?: string
          created_at?: string | null
          customs_data?: Json | null
          expiration_date?: string | null
          id?: string
          item_id?: string
          manufacturing_date?: string | null
          notes?: string | null
          purchase_price?: number | null
          quantity_available?: number | null
          quantity_received?: number
          quantity_reserved?: number | null
          quantity_sold?: number | null
          received_date?: string
          storage_conditions?: string | null
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "item_batches_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_batches_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_batches_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "item_batches_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_batches_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_batches_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_batches_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "item_batches_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      item_views: {
        Row: {
          created_at: string | null
          id: string
          ip_address: unknown
          item_id: string
          user_agent: string | null
          user_id: string | null
          view_duration: number | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          ip_address?: unknown
          item_id: string
          user_agent?: string | null
          user_id?: string | null
          view_duration?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          ip_address?: unknown
          item_id?: string
          user_agent?: string | null
          user_id?: string | null
          view_duration?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "item_views_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_views_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_views_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "item_views_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_views_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_views_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_views_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "item_views_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      items: {
        Row: {
          allow_offers: boolean | null
          attributes: Json | null
          available_quantity: number | null
          brand: string | null
          category_id: number | null
          condition: string
          cost_price: number | null
          created_at: string | null
          deleted_at: string | null
          description: string | null
          discount_percent: number | null
          discount_price: number | null
          favorites_count: number | null
          for_sale_at: string | null
          id: string
          images: string[]
          inventory_number: string | null
          is_auto_approved: boolean | null
          is_negotiable: boolean | null
          is_verified: boolean | null
          listing_type: string | null
          location_id: string | null
          model: string | null
          original_price: number | null
          price: number | null
          quantity: number
          requests_count: number | null
          requires_moderation: boolean | null
          reserved_quantity: number | null
          serial_number: string | null
          shipping_options: Json | null
          slug: string
          sold_at: string | null
          sold_price: number | null
          sold_to: string | null
          source: string | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string | null
          user_id: string
          views_count: number | null
          visibility: string | null
          weight_kg: number | null
        }
        Insert: {
          allow_offers?: boolean | null
          attributes?: Json | null
          available_quantity?: number | null
          brand?: string | null
          category_id?: number | null
          condition?: string
          cost_price?: number | null
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          discount_percent?: number | null
          discount_price?: number | null
          favorites_count?: number | null
          for_sale_at?: string | null
          id?: string
          images?: string[]
          inventory_number?: string | null
          is_auto_approved?: boolean | null
          is_negotiable?: boolean | null
          is_verified?: boolean | null
          listing_type?: string | null
          location_id?: string | null
          model?: string | null
          original_price?: number | null
          price?: number | null
          quantity?: number
          requests_count?: number | null
          requires_moderation?: boolean | null
          reserved_quantity?: number | null
          serial_number?: string | null
          shipping_options?: Json | null
          slug: string
          sold_at?: string | null
          sold_price?: number | null
          sold_to?: string | null
          source?: string | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string | null
          user_id: string
          views_count?: number | null
          visibility?: string | null
          weight_kg?: number | null
        }
        Update: {
          allow_offers?: boolean | null
          attributes?: Json | null
          available_quantity?: number | null
          brand?: string | null
          category_id?: number | null
          condition?: string
          cost_price?: number | null
          created_at?: string | null
          deleted_at?: string | null
          description?: string | null
          discount_percent?: number | null
          discount_price?: number | null
          favorites_count?: number | null
          for_sale_at?: string | null
          id?: string
          images?: string[]
          inventory_number?: string | null
          is_auto_approved?: boolean | null
          is_negotiable?: boolean | null
          is_verified?: boolean | null
          listing_type?: string | null
          location_id?: string | null
          model?: string | null
          original_price?: number | null
          price?: number | null
          quantity?: number
          requests_count?: number | null
          requires_moderation?: boolean | null
          reserved_quantity?: number | null
          serial_number?: string | null
          shipping_options?: Json | null
          slug?: string
          sold_at?: string | null
          sold_price?: number | null
          sold_to?: string | null
          source?: string | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          user_id?: string
          views_count?: number | null
          visibility?: string | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_sold_to_fkey"
            columns: ["sold_to"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_sold_to_fkey"
            columns: ["sold_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string
          allow_pickup: boolean | null
          characteristics: Json | null
          city: string
          contact_email: string | null
          contact_phone: string | null
          country: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          is_public: boolean | null
          items_count: number | null
          latitude: number | null
          location_code: string | null
          longitude: number | null
          name: string
          postal_code: string | null
          region: string | null
          type: string
          updated_at: string | null
          user_id: string
          working_hours: Json | null
        }
        Insert: {
          address: string
          allow_pickup?: boolean | null
          characteristics?: Json | null
          city: string
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          is_public?: boolean | null
          items_count?: number | null
          latitude?: number | null
          location_code?: string | null
          longitude?: number | null
          name: string
          postal_code?: string | null
          region?: string | null
          type?: string
          updated_at?: string | null
          user_id: string
          working_hours?: Json | null
        }
        Update: {
          address?: string
          allow_pickup?: boolean | null
          characteristics?: Json | null
          city?: string
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          is_public?: boolean | null
          items_count?: number | null
          latitude?: number | null
          location_code?: string | null
          longitude?: number | null
          name?: string
          postal_code?: string | null
          region?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string
          working_hours?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "locations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_queue: {
        Row: {
          action: string
          auto_check_results: Json | null
          created_at: string | null
          current_data: Json | null
          decision: string | null
          decision_notes: string | null
          decision_reason: string | null
          expires_at: string | null
          fraud_score: number | null
          id: string
          item_id: string
          moderator_id: string | null
          priority: number | null
          reviewed_at: string | null
          status: string
          submitted_data: Json
          updated_at: string | null
          user_id: string
        }
        Insert: {
          action: string
          auto_check_results?: Json | null
          created_at?: string | null
          current_data?: Json | null
          decision?: string | null
          decision_notes?: string | null
          decision_reason?: string | null
          expires_at?: string | null
          fraud_score?: number | null
          id?: string
          item_id: string
          moderator_id?: string | null
          priority?: number | null
          reviewed_at?: string | null
          status?: string
          submitted_data: Json
          updated_at?: string | null
          user_id: string
        }
        Update: {
          action?: string
          auto_check_results?: Json | null
          created_at?: string | null
          current_data?: Json | null
          decision?: string | null
          decision_notes?: string | null
          decision_reason?: string | null
          expires_at?: string | null
          fraud_score?: number | null
          id?: string
          item_id?: string
          moderator_id?: string | null
          priority?: number | null
          reviewed_at?: string | null
          status?: string
          submitted_data?: Json
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_queue_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "moderation_queue_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "moderation_queue_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "moderation_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          data: Json | null
          expires_at: string | null
          id: string
          is_archived: boolean | null
          is_read: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          data?: Json | null
          expires_at?: string | null
          id?: string
          is_archived?: boolean | null
          is_read?: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          data?: Json | null
          expires_at?: string | null
          id?: string
          is_archived?: boolean | null
          is_read?: boolean | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          id: string
          metadata: Json | null
          payment_method: string
          payment_provider: string
          provider_transaction_id: string | null
          status: string
          subscription_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          payment_method: string
          payment_provider: string
          provider_transaction_id?: string | null
          status?: string
          subscription_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          payment_method?: string
          payment_provider?: string
          provider_transaction_id?: string | null
          status?: string
          subscription_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active_items: number | null
          auto_approval_threshold: number | null
          avatar_url: string | null
          buyer_rating: number | null
          city: string | null
          country: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          inventory_prefix: string
          is_verified: boolean | null
          joined_at: string | null
          last_login_at: string | null
          last_moderation_warning: string | null
          last_seen_at: string | null
          moderation_score: number | null
          phone: string | null
          region: string | null
          seller_rating: number | null
          settings: Json | null
          successful_deals: number | null
          total_items: number | null
          total_reviews: number | null
          updated_at: string | null
          username: string
          verification_level: string | null
          warnings_count: number | null
        }
        Insert: {
          active_items?: number | null
          auto_approval_threshold?: number | null
          avatar_url?: string | null
          buyer_rating?: number | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          inventory_prefix: string
          is_verified?: boolean | null
          joined_at?: string | null
          last_login_at?: string | null
          last_moderation_warning?: string | null
          last_seen_at?: string | null
          moderation_score?: number | null
          phone?: string | null
          region?: string | null
          seller_rating?: number | null
          settings?: Json | null
          successful_deals?: number | null
          total_items?: number | null
          total_reviews?: number | null
          updated_at?: string | null
          username: string
          verification_level?: string | null
          warnings_count?: number | null
        }
        Update: {
          active_items?: number | null
          auto_approval_threshold?: number | null
          avatar_url?: string | null
          buyer_rating?: number | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          inventory_prefix?: string
          is_verified?: boolean | null
          joined_at?: string | null
          last_login_at?: string | null
          last_moderation_warning?: string | null
          last_seen_at?: string | null
          moderation_score?: number | null
          phone?: string | null
          region?: string | null
          seller_rating?: number | null
          settings?: Json | null
          successful_deals?: number | null
          total_items?: number | null
          total_reviews?: number | null
          updated_at?: string | null
          username?: string
          verification_level?: string | null
          warnings_count?: number | null
        }
        Relationships: []
      }
      request_items: {
        Row: {
          id: string
          is_available: boolean | null
          is_price_negotiable: boolean | null
          item_id: string
          note: string | null
          request_id: string
          requested_price: number | null
          requested_quantity: number
          seller_note: string | null
          seller_price: number | null
          snapshot: Json
        }
        Insert: {
          id?: string
          is_available?: boolean | null
          is_price_negotiable?: boolean | null
          item_id: string
          note?: string | null
          request_id: string
          requested_price?: number | null
          requested_quantity?: number
          seller_note?: string | null
          seller_price?: number | null
          snapshot: Json
        }
        Update: {
          id?: string
          is_available?: boolean | null
          is_price_negotiable?: boolean | null
          item_id?: string
          note?: string | null
          request_id?: string
          requested_price?: number | null
          requested_quantity?: number
          seller_note?: string | null
          seller_price?: number | null
          snapshot?: Json
        }
        Relationships: [
          {
            foreignKeyName: "request_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "request_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "buyer_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_placements: {
        Row: {
          batch_id: string
          bin_id: string
          id: string
          item_id: string
          last_checked_at: string | null
          placed_at: string | null
          placed_by: string
          quantity: number
          status: string | null
        }
        Insert: {
          batch_id: string
          bin_id: string
          id?: string
          item_id: string
          last_checked_at?: string | null
          placed_at?: string | null
          placed_by: string
          quantity: number
          status?: string | null
        }
        Update: {
          batch_id?: string
          bin_id?: string
          id?: string
          item_id?: string
          last_checked_at?: string | null
          placed_at?: string | null
          placed_by?: string
          quantity?: number
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_placements_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "item_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_placements_bin_id_fkey"
            columns: ["bin_id"]
            isOneToOne: false
            referencedRelation: "storage_bins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_placements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_placements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_placements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "stock_placements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_placements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_placements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_placements_placed_by_fkey"
            columns: ["placed_by"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "stock_placements_placed_by_fkey"
            columns: ["placed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_bins: {
        Row: {
          bin_type: string | null
          code: string
          created_at: string | null
          current_quantity: number | null
          dimensions: Json | null
          id: string
          is_occupied: boolean | null
          max_volume: number | null
          max_weight: number | null
          name: string | null
          x_coordinate: number | null
          y_coordinate: number | null
          z_coordinate: number | null
          zone_id: string
        }
        Insert: {
          bin_type?: string | null
          code: string
          created_at?: string | null
          current_quantity?: number | null
          dimensions?: Json | null
          id?: string
          is_occupied?: boolean | null
          max_volume?: number | null
          max_weight?: number | null
          name?: string | null
          x_coordinate?: number | null
          y_coordinate?: number | null
          z_coordinate?: number | null
          zone_id: string
        }
        Update: {
          bin_type?: string | null
          code?: string
          created_at?: string | null
          current_quantity?: number | null
          dimensions?: Json | null
          id?: string
          is_occupied?: boolean | null
          max_volume?: number | null
          max_weight?: number | null
          name?: string | null
          x_coordinate?: number | null
          y_coordinate?: number | null
          z_coordinate?: number | null
          zone_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "storage_bins_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "storage_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_zones: {
        Row: {
          attributes: Json | null
          code: string
          created_at: string | null
          id: string
          name: string
          sort_order: number | null
          warehouse_id: string
          zone_type: string | null
        }
        Insert: {
          attributes?: Json | null
          code: string
          created_at?: string | null
          id?: string
          name: string
          sort_order?: number | null
          warehouse_id: string
          zone_type?: string | null
        }
        Update: {
          attributes?: Json | null
          code?: string
          created_at?: string | null
          id?: string
          name?: string
          sort_order?: number | null
          warehouse_id?: string
          zone_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "storage_zones_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          plan_type: string
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_type?: string
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_type?: string
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_actions: {
        Row: {
          action_type: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: unknown
          item_id: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          action_type: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          item_id?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action_type?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          item_id?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_actions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_actions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_actions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "user_actions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_actions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_actions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_actions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_actions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      violations: {
        Row: {
          actions_taken: Json
          appeal_reason: string | null
          appeal_reviewed_by: string | null
          appeal_status: string | null
          created_at: string | null
          description: string
          evidence: Json | null
          expires_at: string | null
          id: string
          is_appealed: boolean | null
          item_id: string | null
          moderator_id: string | null
          severity: string
          updated_at: string | null
          user_id: string
          violation_type: string
        }
        Insert: {
          actions_taken?: Json
          appeal_reason?: string | null
          appeal_reviewed_by?: string | null
          appeal_status?: string | null
          created_at?: string | null
          description: string
          evidence?: Json | null
          expires_at?: string | null
          id?: string
          is_appealed?: boolean | null
          item_id?: string | null
          moderator_id?: string | null
          severity?: string
          updated_at?: string | null
          user_id: string
          violation_type: string
        }
        Update: {
          actions_taken?: Json
          appeal_reason?: string | null
          appeal_reviewed_by?: string | null
          appeal_status?: string | null
          created_at?: string | null
          description?: string
          evidence?: Json | null
          expires_at?: string | null
          id?: string
          is_appealed?: boolean | null
          item_id?: string | null
          moderator_id?: string | null
          severity?: string
          updated_at?: string | null
          user_id?: string
          violation_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "violations_appeal_reviewed_by_fkey"
            columns: ["appeal_reviewed_by"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "violations_appeal_reviewed_by_fkey"
            columns: ["appeal_reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "violations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "violations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "violations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["item_id"]
          },
          {
            foreignKeyName: "violations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "violations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "violations_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "vw_simple_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "violations_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "violations_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "violations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "violations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          capacity_volume: number | null
          capacity_weight: number | null
          code: string
          created_at: string | null
          id: string
          is_active: boolean | null
          location_id: string
          manager_id: string | null
          name: string
          temperature_zone: string | null
          type: string | null
          updated_at: string | null
        }
        Insert: {
          capacity_volume?: number | null
          capacity_weight?: number | null
          code: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          location_id: string
          manager_id?: string | null
          name: string
          temperature_zone?: string | null
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          capacity_volume?: number | null
          capacity_weight?: number | null
          code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          location_id?: string
          manager_id?: string | null
          name?: string
          temperature_zone?: string | null
          type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "warehouses_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warehouses_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "warehouses_manager_id_fkey"
            columns: ["manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      inventory_items: {
        Row: {
          allow_offers: boolean | null
          attributes: Json | null
          available_quantity: number | null
          brand: string | null
          category_id: number | null
          category_name: string | null
          condition: string | null
          cost_price: number | null
          created_at: string | null
          deleted_at: string | null
          description: string | null
          discount_percent: number | null
          discount_price: number | null
          favorites_count: number | null
          for_sale_at: string | null
          id: string | null
          images: string[] | null
          inventory_number: string | null
          is_auto_approved: boolean | null
          is_negotiable: boolean | null
          is_verified: boolean | null
          listing_type: string | null
          location_address: string | null
          location_id: string | null
          location_name: string | null
          model: string | null
          original_price: number | null
          price: number | null
          quantity: number | null
          requests_count: number | null
          requires_moderation: boolean | null
          reserved_quantity: number | null
          serial_number: string | null
          shipping_options: Json | null
          slug: string | null
          sold_at: string | null
          sold_price: number | null
          sold_to: string | null
          source: string | null
          status: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
          user_id: string | null
          user_plan: string | null
          views_count: number | null
          visibility: string | null
          weight_kg: number | null
        }
        Relationships: [
          {
            foreignKeyName: "items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_sold_to_fkey"
            columns: ["sold_to"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_sold_to_fkey"
            columns: ["sold_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_dashboard: {
        Row: {
          category_name: string | null
          fraud_score: number | null
          full_name: string | null
          images: string[] | null
          item_id: string | null
          item_status: string | null
          listing_type: string | null
          moderation_score: number | null
          plan_type: string | null
          price: number | null
          priority: number | null
          queue_id: string | null
          queue_status: string | null
          seller_rating: number | null
          submitted_at: string | null
          title: string | null
          user_id: string | null
          username: string | null
          warnings_count: number | null
        }
        Relationships: []
      }
      simple_listings: {
        Row: {
          address: string | null
          category_id: number | null
          city: string | null
          condition: string | null
          country: string | null
          created_at: string | null
          description: string | null
          id: string | null
          images: string[] | null
          location_id: string | null
          price: number | null
          region: string | null
          seller_avatar: string | null
          seller_rating: number | null
          seller_username: string | null
          status: string | null
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_inventory_items: {
        Row: {
          allow_offers: boolean | null
          attributes: Json | null
          available_quantity: number | null
          brand: string | null
          category_id: number | null
          category_name: string | null
          condition: string | null
          cost_price: number | null
          created_at: string | null
          deleted_at: string | null
          description: string | null
          discount_percent: number | null
          discount_price: number | null
          favorites_count: number | null
          for_sale_at: string | null
          id: string | null
          images: string[] | null
          inventory_number: string | null
          is_auto_approved: boolean | null
          is_negotiable: boolean | null
          is_verified: boolean | null
          listing_type: string | null
          location_id: string | null
          location_name: string | null
          model: string | null
          original_price: number | null
          price: number | null
          quantity: number | null
          requests_count: number | null
          requires_moderation: boolean | null
          reserved_quantity: number | null
          serial_number: string | null
          shipping_options: Json | null
          slug: string | null
          sold_at: string | null
          sold_price: number | null
          sold_to: string | null
          source: string | null
          status: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
          user_id: string | null
          user_plan: string | null
          views_count: number | null
          visibility: string | null
          weight_kg: number | null
        }
        Relationships: [
          {
            foreignKeyName: "items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_sold_to_fkey"
            columns: ["sold_to"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_sold_to_fkey"
            columns: ["sold_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_simple_listings: {
        Row: {
          address: string | null
          category_id: number | null
          city: string | null
          condition: string | null
          country: string | null
          created_at: string | null
          description: string | null
          id: string | null
          images: string[] | null
          location_id: string | null
          price: number | null
          region: string | null
          status: string | null
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "moderation_dashboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      can_user_create_item: {
        Args: { item_type: string; user_uuid: string }
        Returns: {
          can_create: boolean
          limit_remaining: number
          reason: string
        }[]
      }
      generate_inventory_number: {
        Args: {
          p_category_id?: number
          p_location_id?: string
          p_user_id: string
        }
        Returns: string
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
