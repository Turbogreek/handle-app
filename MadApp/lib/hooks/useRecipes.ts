import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import { useAuth } from "./useAuth";
import type { PostgrestError } from "@supabase/supabase-js";
import type {
  Recipe,
  Ingredient,
  Step,
  RecipeTag,
  SavedRecipe,
  RecipeWithDetails,
} from "../../types";
import { listLocalAdminRecipes, getLocalAdminRecipe } from "../localAdminRecipes";
import { subscribeToRecipeSync } from "../recipesSync";

type UseRecipesOptions = {
  search?: string;
  tag?: string;
  onlyMine?: boolean;
  onlySaved?: boolean;
  publicOnly?: boolean;
  excludeOwn?: boolean;
  savedFilter?: "all" | "mine" | "saved" | "standard" | "pinned" | "starred";
  sortBy?: "newest" | "oldest" | "name_az" | "shortest_prep";
};

function sortBySortOrder<T extends { sort_order: number | null }>(items: T[]) {
  return [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

function belongsInRecipeBook(recipe: RecipeWithDetails, userId: string | null) {
  return (
    recipe.user_id === userId ||
    recipe.is_standard ||
    !!recipe.saved?.is_saved
  );
}

export function useRecipes(options?: UseRecipesOptions) {
  const { user, loading: authLoading } = useAuth();
  const isMounted = useRef(true);

  const [recipes, setRecipes] = useState<RecipeWithDetails[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<PostgrestError | null>(null);

  const fetchRecipes = useCallback(async (config?: { showLoading?: boolean }) => {
    const showLoading = config?.showLoading ?? true;

    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      if (user?.id === "admin") {
        const localRecipes = await listLocalAdminRecipes();
        const activeSavedFilter =
          options?.savedFilter ??
          (options?.onlyMine ? "mine" : options?.onlySaved ? "saved" : "all");

        const filteredRecipes = localRecipes
          .filter((recipe) => {
            const matchesSearch = options?.search
              ? recipe.title.toLowerCase().includes(options.search.toLowerCase())
              : true;
            const matchesTag = options?.tag
              ? recipe.tags.some(
                  (tagItem) => tagItem.tag.toLowerCase() === options.tag?.toLowerCase(),
                )
              : true;

            if (!matchesSearch || !matchesTag) {
              return false;
            }

            if (options?.publicOnly && !recipe.is_public) {
              return false;
            }

            if (activeSavedFilter === "mine") {
              return recipe.user_id === "admin";
            }

            if (activeSavedFilter === "saved") {
              return !!recipe.saved?.is_saved;
            }

            if (activeSavedFilter === "standard") {
              return recipe.is_standard;
            }

            if (activeSavedFilter === "pinned") {
              return !!recipe.saved?.is_pinned;
            }

            if (activeSavedFilter === "starred") {
              return !!recipe.saved?.is_starred;
            }

            return true;
          })
          .sort((left, right) => {
            if (options?.sortBy === "oldest") {
              return left.created_at.localeCompare(right.created_at);
            }

            if (options?.sortBy === "name_az") {
              return left.title.localeCompare(right.title, "da");
            }

            if (options?.sortBy === "shortest_prep") {
              const leftPrep = left.prep_time_min ?? Number.MAX_SAFE_INTEGER;
              const rightPrep = right.prep_time_min ?? Number.MAX_SAFE_INTEGER;
              return leftPrep - rightPrep;
            }

            return right.created_at.localeCompare(left.created_at);
          });

        if (isMounted.current) {
          setRecipes(filteredRecipes);
          if (showLoading) {
            setLoading(false);
          }
        }
        return;
      }

      // If onlyMine/onlySaved require a logged-in user, but none available, return empty
      const userId = user?.id ?? null;

      if (options?.onlyMine && !userId) {
        setRecipes([]);
        if (showLoading) {
          setLoading(false);
        }
        return;
      }

      if (options?.onlySaved && !userId) {
        setRecipes([]);
        if (showLoading) {
          setLoading(false);
        }
        return;
      }

      const activeSavedFilter =
        options?.savedFilter ??
        (options?.onlyMine ? "mine" : options?.onlySaved ? "saved" : "all");

      // If saved-related filters or tag filters are present, collect recipe IDs to filter by
      let recipeIdFilter: string[] | undefined;

      if (
        (activeSavedFilter === "saved" ||
          activeSavedFilter === "pinned" ||
          activeSavedFilter === "starred") &&
        userId
      ) {
        const { data: savedRows, error: savedErr } = await supabase
          .from("saved_recipes")
          .select("recipe_id, is_saved, is_pinned, is_starred")
          .eq("user_id", userId);
        if (savedErr) throw savedErr;
        const filteredRows = (savedRows ?? []).filter((row: any) => {
          if (activeSavedFilter === "pinned") return !!row.is_pinned;
          if (activeSavedFilter === "starred") return !!row.is_starred;
          return !!row.is_saved;
        });
        recipeIdFilter = filteredRows.map((r: any) => r.recipe_id) as string[];
        if (recipeIdFilter.length === 0) {
          setRecipes([]);
          if (showLoading) {
            setLoading(false);
          }
          return;
        }
      }

      if (options?.tag) {
        const { data: tagRows, error: tagErr } = await supabase
          .from("recipe_tags")
          .select("recipe_id")
          .ilike("tag", options.tag);
        if (tagErr) throw tagErr;
        const tagIds = (tagRows ?? []).map((r: any) => r.recipe_id) as string[];
        if (tagIds.length === 0) {
          setRecipes([]);
          if (showLoading) {
            setLoading(false);
          }
          return;
        }
        recipeIdFilter = recipeIdFilter
          ? recipeIdFilter.filter((id) => tagIds.includes(id))
          : tagIds;
        if (recipeIdFilter.length === 0) {
          setRecipes([]);
          if (showLoading) {
            setLoading(false);
          }
          return;
        }
      }

      // Build recipes query
      let q = supabase
        .from("recipes")
        .select("*, ingredients(*), steps(*), recipe_tags(*)") as any;

      if (options?.search) {
        q = q.ilike("title", `%${options.search}%`);
      }

      if (activeSavedFilter === "mine" && userId) {
        q = q.eq("user_id", userId);
      }

      if (activeSavedFilter === "standard") {
        q = q.eq("is_standard", true);
      }

      if (options?.publicOnly) {
        q = q.eq("is_public", true);
      }

      if (options?.excludeOwn && userId) {
        q = q.neq("user_id", userId);
      }

      if (recipeIdFilter) {
        q = q.in("id", recipeIdFilter);
      }

      if (options?.sortBy === "oldest") {
        q = q.order("created_at", { ascending: true });
      } else if (options?.sortBy === "name_az") {
        q = q.order("title", { ascending: true });
      } else if (options?.sortBy === "shortest_prep") {
        q = q.order("prep_time_min", { ascending: true, nullsFirst: false });
      } else {
        q = q.order("created_at", { ascending: false });
      }

      const { data: recipeRows, error: recipesErr } = await q;
      if (recipesErr) throw recipesErr;

      // fetch saved status for the current user (if logged in)
      const savedMap: Record<string, SavedRecipe> = {};
      if (userId) {
        const { data: savedFull, error: savedFullErr } = await supabase
          .from("saved_recipes")
          .select("*")
          .eq("user_id", userId);
        if (savedFullErr) throw savedFullErr;
        (savedFull ?? []).forEach((s: any) => {
          savedMap[s.recipe_id] = s as SavedRecipe;
        });
      }

      const authorMap: Record<string, string | null> = {};
      const authorIds = Array.from(
        new Set((recipeRows ?? []).map((r: any) => r.user_id).filter(Boolean)),
      );

      if (authorIds.length > 0) {
        const { data: profileRows } = await (supabase
          .from("profiles") as any)
          .select("id, full_name")
          .in("id", authorIds);

        (profileRows ?? []).forEach((profile: any) => {
          authorMap[profile.id] = profile.full_name ?? null;
        });
      }

      const transformed: RecipeWithDetails[] = (recipeRows ?? [])
        .map((r: any) => {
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
            like_count: r.like_count ?? 0,
            created_at: r.created_at,
            updated_at: r.updated_at,
          };

          const ingredients = sortBySortOrder((r.ingredients ?? []) as Ingredient[]);
          const steps = sortBySortOrder((r.steps ?? []) as Step[]);
          const tags = (r.recipe_tags ?? []) as RecipeTag[];

          return {
            ...base,
            ingredients,
            steps,
            tags,
            saved: savedMap[r.id],
            author_name: authorMap[r.user_id] ?? null,
          };
        })
        .filter((recipe: RecipeWithDetails) => {
          if (activeSavedFilter === "all" && userId && !options?.publicOnly) {
            return belongsInRecipeBook(recipe, userId);
          }

          if (activeSavedFilter === "saved") return !!recipe.saved?.is_saved;
          if (activeSavedFilter === "standard") return recipe.is_standard;
          if (activeSavedFilter === "pinned") return !!recipe.saved?.is_pinned;
          if (activeSavedFilter === "starred")
            return !!recipe.saved?.is_starred;
          return true;
        });

      if (isMounted.current) setRecipes(transformed);
    } catch (err: any) {
      if (isMounted.current) setError(err as PostgrestError);
    } finally {
      if (isMounted.current && showLoading) setLoading(false);
    }
  }, [
    options?.search,
    options?.tag,
    options?.onlyMine,
    options?.onlySaved,
    options?.publicOnly,
    options?.excludeOwn,
    options?.savedFilter,
    options?.sortBy,
    user?.id,
  ]);

  useEffect(() => {
    isMounted.current = true;
    // trigger initial fetch when auth state stabilizes
    if (!authLoading) fetchRecipes();
    return () => {
      isMounted.current = false;
    };
  }, [fetchRecipes, authLoading]);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    return subscribeToRecipeSync(() => {
      fetchRecipes({ showLoading: false });
    });
  }, [authLoading, fetchRecipes]);

  return {
    recipes,
    loading: loading || authLoading,
    error,
    refetch: () => fetchRecipes(),
  };
}

export function useRecipe(id: string) {
  const { user, loading: authLoading } = useAuth();
  const isMounted = useRef(true);

  const [recipe, setRecipe] = useState<RecipeWithDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<PostgrestError | null>(null);

  const fetchRecipe = useCallback(async (config?: { showLoading?: boolean }) => {
    if (!id) return;
    const showLoading = config?.showLoading ?? true;

    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      if (user?.id === "admin") {
        const localRecipe = await getLocalAdminRecipe(id);
        if (!localRecipe) {
          throw new Error("Recipe not found.");
        }

        if (isMounted.current) {
          setRecipe(localRecipe);
          if (showLoading) {
            setLoading(false);
          }
        }
        return;
      }

      const { data: rows, error: recipeErr } = await supabase
        .from("recipes")
        .select("*, ingredients(*), steps(*), recipe_tags(*)")
        .eq("id", id)
        .single();
      if (recipeErr) throw recipeErr;

      const r: any = rows;

      const ingredients = sortBySortOrder((r.ingredients ?? []) as Ingredient[]);
      const steps = sortBySortOrder((r.steps ?? []) as Step[]);
      const tags = (r.recipe_tags ?? []) as RecipeTag[];

      let saved: SavedRecipe | undefined = undefined;
      if (user?.id) {
        const { data: savedRows, error: savedErr } = await supabase
          .from("saved_recipes")
          .select("*")
          .eq("user_id", user.id)
          .eq("recipe_id", id)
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
        like_count: r.like_count ?? 0,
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
      if (isMounted.current && showLoading) setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    isMounted.current = true;
    if (!authLoading) fetchRecipe();
    return () => {
      isMounted.current = false;
    };
  }, [fetchRecipe, authLoading]);

  useEffect(() => {
    if (authLoading || !id) {
      return;
    }

    return subscribeToRecipeSync(() => {
      fetchRecipe({ showLoading: false });
    });
  }, [authLoading, fetchRecipe, id]);

  return {
    recipe,
    loading: loading || authLoading,
    error,
    refetch: () => fetchRecipe(),
  };
}

export function useMyRecipes() {
  return useRecipes({ savedFilter: "mine" });
}

export function useHasStandardRecipes() {
  const { user, loading: authLoading } = useAuth();
  const isMounted = useRef(true);
  const [hasStandardRecipes, setHasStandardRecipes] = useState(false);

  const fetchHasStandardRecipes = useCallback(async () => {
    try {
      if (user?.id === "admin") {
        const localRecipes = await listLocalAdminRecipes();
        if (isMounted.current) {
          setHasStandardRecipes(localRecipes.some((recipe) => recipe.is_standard));
        }
        return;
      }

      const { data, error } = await supabase
        .from("recipes")
        .select("id")
        .eq("is_standard", true)
        .limit(1);

      if (error) {
        throw error;
      }

      if (isMounted.current) {
        setHasStandardRecipes((data ?? []).length > 0);
      }
    } catch {
      if (isMounted.current) {
        setHasStandardRecipes(false);
      }
    }
  }, [user?.id]);

  useEffect(() => {
    isMounted.current = true;
    if (!authLoading) {
      fetchHasStandardRecipes();
    }

    return () => {
      isMounted.current = false;
    };
  }, [authLoading, fetchHasStandardRecipes]);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    return subscribeToRecipeSync(fetchHasStandardRecipes);
  }, [authLoading, fetchHasStandardRecipes]);

  return hasStandardRecipes;
}
