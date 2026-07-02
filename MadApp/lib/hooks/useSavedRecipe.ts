import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../supabase";
import { notifyRecipeChanged } from "../recipesSync";
import { useAuth } from "./useAuth";

type SavedState = {
  isSaved: boolean;
  isPinned: boolean;
  isStarred: boolean;
};

type EnsureRowOptions = Partial<SavedState>;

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
  const [isMutating, setIsMutating] = useState(false);
  const isMutatingRef = useRef(false);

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

  const ensureRow = useCallback(async (defaults?: EnsureRowOptions) => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    const { error } = await (supabase.from("saved_recipes") as any).upsert(
      [
        {
          user_id: user.id,
          recipe_id: recipeId,
          is_saved: defaults?.isSaved ?? true,
          is_pinned: defaults?.isPinned ?? false,
          is_starred: defaults?.isStarred ?? false,
        },
      ],
      { onConflict: "user_id,recipe_id", ignoreDuplicates: true },
    );

    if (error) throw error;
  }, [isSupabaseUser, recipeId, user?.id]);

  const deleteRow = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    const { error } = await supabase
      .from("saved_recipes")
      .delete()
      .eq("user_id", user.id)
      .eq("recipe_id", recipeId);

    if (error) throw error;
  }, [isSupabaseUser, recipeId, user?.id]);

  const toggleSave = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    if (isMutatingRef.current) {
      return;
    }

    isMutatingRef.current = true;
    setIsMutating(true);

    const previous = state;
    const nextSaved = !state.isSaved;

    setState((current) => ({
      ...current,
      isSaved: nextSaved,
      isPinned: nextSaved ? current.isPinned : false,
    }));

    try {
      if (nextSaved) {
        await ensureRow({ isSaved: true });
        const { error } = await (supabase
          .from("saved_recipes") as any)
          .update({ is_saved: true })
          .eq("user_id", user.id)
          .eq("recipe_id", recipeId);

        if (error) throw error;
      } else {
        const { error } = await (supabase
          .from("saved_recipes") as any)
          .update({ is_saved: false, is_pinned: false })
          .eq("user_id", user.id)
          .eq("recipe_id", recipeId);

        if (error) throw error;

        if (!state.isStarred) {
          await deleteRow();
        }
      }

      notifyRecipeChanged();
    } catch {
      setState(previous);
    } finally {
      isMutatingRef.current = false;
      setIsMutating(false);
    }
  }, [deleteRow, ensureRow, isSupabaseUser, recipeId, state, user?.id]);

  const togglePin = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    if (isMutatingRef.current) {
      return;
    }

    isMutatingRef.current = true;
    setIsMutating(true);

    const previous = state;
    const nextPinned = !state.isPinned;

    setState((current) => ({
      ...current,
      isSaved: nextPinned ? true : current.isSaved,
      isPinned: nextPinned,
    }));

    try {
      await ensureRow({ isSaved: nextPinned, isPinned: nextPinned });
      const { error } = await (supabase
        .from("saved_recipes") as any)
        .update({
          is_pinned: nextPinned,
          ...(nextPinned ? { is_saved: true } : {}),
        })
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId);

      if (error) throw error;

      if (!nextPinned && !state.isSaved && !state.isStarred) {
        await deleteRow();
      }

      notifyRecipeChanged();
    } catch {
      setState(previous);
    } finally {
      isMutatingRef.current = false;
      setIsMutating(false);
    }
  }, [deleteRow, ensureRow, isSupabaseUser, recipeId, state, user?.id]);

  const toggleStar = useCallback(async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    if (isMutatingRef.current) {
      return;
    }

    isMutatingRef.current = true;
    setIsMutating(true);

    const previous = state;
    const nextStarred = !state.isStarred;

    setState((current) => ({
      ...current,
      isStarred: nextStarred,
    }));

    try {
      await ensureRow({ isSaved: false, isStarred: nextStarred });
      const { error } = await (supabase
        .from("saved_recipes") as any)
        .update({ is_starred: nextStarred })
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId);

      if (error) throw error;

      if (!nextStarred && !state.isSaved && !state.isPinned) {
        await deleteRow();
      }

      notifyRecipeChanged();
    } catch {
      setState(previous);
    } finally {
      isMutatingRef.current = false;
      setIsMutating(false);
    }
  }, [deleteRow, ensureRow, isSupabaseUser, recipeId, state, user?.id]);

  return useMemo(
    () => ({
      ...state,
      canManageSavedRecipes: isSupabaseUser,
      isMutating,
      toggleSave,
      togglePin,
      toggleStar,
    }),
    [isMutating, isSupabaseUser, state, togglePin, toggleSave, toggleStar],
  );
}
