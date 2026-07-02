export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      recipes: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          image_url: string | null;
          prep_time_min: number | null;
          servings: number | null;
          is_public: boolean;
          is_standard: boolean;
          like_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          image_url?: string | null;
          prep_time_min?: number | null;
          servings?: number | null;
          is_public?: boolean;
          is_standard?: boolean;
          like_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          image_url?: string | null;
          prep_time_min?: number | null;
          servings?: number | null;
          is_public?: boolean;
          is_standard?: boolean;
          like_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      ingredients: {
        Row: {
          id: string;
          recipe_id: string;
          name: string;
          amount: number | null;
          unit: string | null;
          sort_order: number | null;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          name: string;
          amount?: number | null;
          unit?: string | null;
          sort_order?: number | null;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          name?: string;
          amount?: number | null;
          unit?: string | null;
          sort_order?: number | null;
        };
      };
      steps: {
        Row: {
          id: string;
          recipe_id: string;
          description: string;
          sort_order: number | null;
          timer_seconds: number | null;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          description: string;
          sort_order?: number | null;
          timer_seconds?: number | null;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          description?: string;
          sort_order?: number | null;
          timer_seconds?: number | null;
        };
      };
      recipe_tags: {
        Row: {
          id: string;
          recipe_id: string;
          tag: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          tag: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          tag?: string;
        };
      };
      saved_recipes: {
        Row: {
          user_id: string;
          recipe_id: string;
          is_saved: boolean;
          is_pinned: boolean;
          is_starred: boolean;
          saved_at: string;
        };
        Insert: {
          user_id: string;
          recipe_id: string;
          is_saved?: boolean;
          is_pinned?: boolean;
          is_starred?: boolean;
          saved_at?: string;
        };
        Update: {
          user_id?: string;
          recipe_id?: string;
          is_saved?: boolean;
          is_pinned?: boolean;
          is_starred?: boolean;
          saved_at?: string;
        };
      };
      pantry_items: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          barcode: string | null;
          amount: number | null;
          unit: string | null;
          expires_at: string | null;
          added_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          barcode?: string | null;
          amount?: number | null;
          unit?: string | null;
          expires_at?: string | null;
          added_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          barcode?: string | null;
          amount?: number | null;
          unit?: string | null;
          expires_at?: string | null;
          added_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
