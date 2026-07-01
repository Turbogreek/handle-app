import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import { useAuth } from "./useAuth";

type SavedState = {
  isSaved: boolean;
  isPinned: boolean;
  isStarred: boolean;
};

export function useSavedRecipe(
  recipeId: string,
  initialState?: Partial<SavedState>,
) {
  const { user, isSupabaseUser } = useAuth();
  const [state, setState] = useState<SavedState>({
    isSaved: !!initialState?.isSaved,
    isPinned: !!initialState?.isPinned,
    isStarred: !!initialState?.isStarred,
  });

  useEffect(() => {
    setState({
      isSaved: !!initialState?.isSaved,
      isPinned: !!initialState?.isPinned,
      isStarred: !!initialState?.isStarred,
    });
  }, [
    initialState?.isSaved,
    initialState?.isPinned,
    initialState?.isStarred,
    recipeId,
  ]);

  const ensureRow = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    const { error } = await supabase.from("saved_recipes").upsert([
      {
        user_id: user.id,
        recipe_id: recipeId,
      },
    ] as any, 
      { onConflict: "user_id,recipe_id" },
    );

    if (error) throw error;
  }, [isSupabaseUser, recipeId, user?.id]);

  const toggleSave = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    const previous = state;
    const nextSaved = !state.isSaved;

    setState((current) => ({
      ...current,
      isSaved: nextSaved,
      isPinned: nextSaved ? current.isPinned : false,
      isStarred: nextSaved ? current.isStarred : false,
    }));

    try {
      if (nextSaved) {
        await ensureRow();
      } else {
        const { error } = await supabase
          .from("saved_recipes")
          .delete()
          .eq("user_id", user.id)
          .eq("recipe_id", recipeId);

        if (error) throw error;
      }
    } catch (error) {
      setState(previous);
      throw error;
    }
  }, [ensureRow, isSupabaseUser, recipeId, state, user?.id]);

  const togglePin = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    const previous = state;
    const nextPinned = !state.isPinned;

    setState((current) => ({
      ...current,
      isSaved: true,
      isPinned: nextPinned,
    }));

    try {
      await ensureRow();
      const { error } = await (supabase
        .from("saved_recipes") as any)
        .update({ is_pinned: nextPinned })
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId);

      if (error) throw error;
    } catch (error) {
      setState(previous);
      throw error;
    }
  }, [ensureRow, isSupabaseUser, recipeId, state, user?.id]);

  const toggleStar = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    const previous = state;
    const nextStarred = !state.isStarred;

    setState((current) => ({
      ...current,
      isSaved: true,
      isStarred: nextStarred,
    }));

    try {
      await ensureRow();
      const { error } = await (supabase
        .from("saved_recipes") as any)
        .update({ is_starred: nextStarred })
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId);

      if (error) throw error;
    } catch (error) {
      setState(previous);
      throw error;
    }
  }, [ensureRow, isSupabaseUser, recipeId, state, user?.id]);

  return useMemo(
    () => ({
      ...state,
      canManageSavedRecipes: isSupabaseUser,
      toggleSave,
      togglePin,
      toggleStar,
    }),
    [isSupabaseUser, state, togglePin, toggleSave, toggleStar],
  );
}
