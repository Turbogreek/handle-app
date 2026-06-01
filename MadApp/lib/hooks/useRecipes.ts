import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase';
import { useAuth } from './useAuth';
import type { PostgrestError } from '@supabase/supabase-js';
import type {
  Recipe,
  Ingredient,
  Step,
  RecipeTag,
  SavedRecipe,
  RecipeWithDetails,
} from '../../types';

type UseRecipesOptions = {
  search?: string;
  tag?: string;
  onlyMine?: boolean;
  onlySaved?: boolean;
};

export function useRecipes(options?: UseRecipesOptions) {
  const { user, loading: authLoading } = useAuth();
  const isMounted = useRef(true);

  const [recipes, setRecipes] = useState<RecipeWithDetails[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<PostgrestError | null>(null);

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // If onlyMine/onlySaved require a logged-in user, but none available, return empty
      const userId = user?.id ?? null;

      if (options?.onlyMine && !userId) {
        setRecipes([]);
        setLoading(false);
        return;
      }

      if (options?.onlySaved && !userId) {
        setRecipes([]);
        setLoading(false);
        return;
      }

      // If onlySaved or tag filters are present, collect recipe IDs to filter by
      let recipeIdFilter: string[] | undefined;

      if (options?.onlySaved && userId) {
        const { data: savedRows, error: savedErr } = await supabase
          .from('saved_recipes')
          .select('recipe_id')
          .eq('user_id', userId);
        if (savedErr) throw savedErr;
        recipeIdFilter = (savedRows ?? []).map((r: any) => r.recipe_id) as string[];
        if (recipeIdFilter.length === 0) {
          setRecipes([]);
          setLoading(false);
          return;
        }
      }

      if (options?.tag) {
        const { data: tagRows, error: tagErr } = await supabase
          .from('recipe_tags')
          .select('recipe_id')
          .ilike('tag', options.tag);
        if (tagErr) throw tagErr;
        const tagIds = (tagRows ?? []).map((r: any) => r.recipe_id) as string[];
        if (tagIds.length === 0) {
          setRecipes([]);
          setLoading(false);
          return;
        }
        recipeIdFilter = recipeIdFilter
          ? recipeIdFilter.filter((id) => tagIds.includes(id))
          : tagIds;
        if (recipeIdFilter.length === 0) {
          setRecipes([]);
          setLoading(false);
          return;
        }
      }

      // Build recipes query
      let q = supabase
        .from('recipes')
        .select('*, ingredients(*), steps(*), recipe_tags(*)') as any;

      if (options?.search) {
        q = q.ilike('title', `%${options.search}%`);
      }

      if (options?.onlyMine && userId) {
        q = q.eq('user_id', userId);
      }

      if (recipeIdFilter) {
        q = q.in('id', recipeIdFilter);
      }

      // order newest first
      q = q.order('created_at', { ascending: false });

      const { data: recipeRows, error: recipesErr } = await q;
      if (recipesErr) throw recipesErr;

      // fetch saved status for the current user (if logged in)
      const savedMap: Record<string, SavedRecipe> = {};
      if (userId) {
        const { data: savedFull, error: savedFullErr } = await supabase
          .from('saved_recipes')
          .select('*')
          .eq('user_id', userId);
        if (savedFullErr) throw savedFullErr;
        (savedFull ?? []).forEach((s: any) => {
          savedMap[s.recipe_id] = s as SavedRecipe;
        });
      }

      const transformed: RecipeWithDetails[] = (recipeRows ?? []).map((r: any) => {
        const base: Recipe = {
          id: r.id,
          user_id: r.user_id,
          title: r.title,
          description: r.description ?? null,
          image_url: r.image_url ?? null,
          prep_time_min: r.prep_time_min ?? null,
          servings: r.servings ?? null,
          is_public: r.is_public,
          is_standard: r.is_standard,
          created_at: r.created_at,
          updated_at: r.updated_at,
        };

        const ingredients = (r.ingredients ?? []) as Ingredient[];
        const steps = ((r.steps ?? []) as Step[]).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        const tags = (r.recipe_tags ?? []) as RecipeTag[];

        return {
          ...base,
          ingredients,
          steps,
          tags,
          saved: savedMap[r.id],
        };
      });

      if (isMounted.current) setRecipes(transformed);
    } catch (err: any) {
      if (isMounted.current) setError(err as PostgrestError);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [options?.search, options?.tag, options?.onlyMine, options?.onlySaved, user?.id]);

  useEffect(() => {
    isMounted.current = true;
    // trigger initial fetch when auth state stabilizes
    if (!authLoading) fetchRecipes();
    return () => {
      isMounted.current = false;
    };
  }, [fetchRecipes, authLoading]);

  return {
    recipes,
    loading: loading || authLoading,
    error,
    refetch: fetchRecipes,
  };
}

export function useRecipe(id: string) {
  const { user, loading: authLoading } = useAuth();
  const isMounted = useRef(true);

  const [recipe, setRecipe] = useState<RecipeWithDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<PostgrestError | null>(null);

  const fetchRecipe = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    try {
      const { data: rows, error: recipeErr } = await supabase
        .from('recipes')
        .select('*, ingredients(*), steps(*), recipe_tags(*)')
        .eq('id', id)
        .single();
      if (recipeErr) throw recipeErr;

      const r: any = rows;

      const ingredients = (r.ingredients ?? []) as Ingredient[];
      const steps = ((r.steps ?? []) as Step[]).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      const tags = (r.recipe_tags ?? []) as RecipeTag[];

      let saved: SavedRecipe | undefined = undefined;
      if (user?.id) {
        const { data: savedRows, error: savedErr } = await supabase
          .from('saved_recipes')
          .select('*')
          .eq('user_id', user.id)
          .eq('recipe_id', id)
          .maybeSingle();
        if (savedErr) throw savedErr;
        saved = savedRows ?? undefined;
      }

      const result: RecipeWithDetails = {
        id: r.id,
        user_id: r.user_id,
        title: r.title,
        description: r.description ?? null,
        image_url: r.image_url ?? null,
        prep_time_min: r.prep_time_min ?? null,
        servings: r.servings ?? null,
        is_public: r.is_public,
        is_standard: r.is_standard,
        created_at: r.created_at,
        updated_at: r.updated_at,
        ingredients,
        steps,
        tags,
        saved,
      };

      if (isMounted.current) setRecipe(result);
    } catch (err: any) {
      if (isMounted.current) setError(err as PostgrestError);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    isMounted.current = true;
    if (!authLoading) fetchRecipe();
    return () => {
      isMounted.current = false;
    };
  }, [fetchRecipe, authLoading]);

  return {
    recipe,
    loading: loading || authLoading,
    error,
    refetch: fetchRecipe,
  };
}

export function useMyRecipes() {
  return useRecipes({ onlyMine: true });
}
