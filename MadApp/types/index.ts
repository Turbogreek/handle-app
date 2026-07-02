export type { Database } from './database.types';

export type Recipe = {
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

export type Ingredient = {
  id: string;
  recipe_id: string;
  name: string;
  amount: number | null;
  unit: string | null;
  sort_order: number | null;
};

export type Step = {
  id: string;
  recipe_id: string;
  description: string;
  sort_order: number | null;
  timer_seconds: number | null;
};

export type RecipeTag = {
  id: string;
  recipe_id: string;
  tag: string;
};

export type SavedRecipe = {
  user_id: string;
  recipe_id: string;
  is_saved: boolean;
  is_pinned: boolean;
  is_starred: boolean;
  saved_at: string;
};

export type RecipeWithDetails = Recipe & {
  ingredients: Ingredient[];
  steps: Step[];
  tags: RecipeTag[];
  saved?: SavedRecipe;
  author_name?: string | null;
};
