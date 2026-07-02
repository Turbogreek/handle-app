import {
  createLocalAdminRecipe,
  deleteLocalAdminRecipe,
  updateLocalAdminRecipe,
} from "../localAdminRecipes";
import {
  isRemoteImageUri,
  removeRecipeImage,
  uploadRecipeImage,
} from "../recipeImages";
import { notifyRecipeChanged } from "../recipesSync";
import type { RecipeFormData } from "../schemas/recipe.schema";
import { supabase } from "../supabase";

function normalizeRecipeData(data: RecipeFormData) {
  return {
    title: data.title.trim(),
    description: data.description?.trim() ? data.description.trim() : null,
    image: data.image,
    prep_time_min: data.prep_time_min ?? null,
    servings: data.servings ?? null,
    is_public: !!data.is_public,
    ingredients: data.ingredients
      .map((ingredient) => ({
        name: ingredient.name.trim(),
        amount: ingredient.amount ?? null,
        unit: ingredient.unit?.trim() ? ingredient.unit.trim() : null,
      }))
      .filter((ingredient) => ingredient.name),
    steps: data.steps
      .map((step) => ({
        description: step.description.trim(),
        timer_seconds: step.timer_seconds ?? null,
      }))
      .filter((step) => step.description),
    tags: data.tags.map((tag) => tag.trim()).filter(Boolean),
  };
}

async function resolveImageUrl(
  image: RecipeFormData["image"],
  userId: string,
) {
  if (!image) {
    return null;
  }

  if (isRemoteImageUri(image.uri)) {
    return image.uri;
  }

  return uploadRecipeImage(image, userId);
}

function isNewlyUploadedImage(
  image: RecipeFormData["image"],
  imageUrl: string | null,
) {
  return !!image && !!imageUrl && !isRemoteImageUri(image.uri);
}

async function cleanupPreviousRecipeImage(
  previousImageUrl: string | null | undefined,
  nextImageUrl?: string | null,
) {
  if (!previousImageUrl || previousImageUrl === nextImageUrl) {
    return;
  }

  try {
    await removeRecipeImage(previousImageUrl);
  } catch {
    // Keep the recipe mutation successful even if storage cleanup misses.
  }
}

export async function createRecipe(
  data: RecipeFormData,
  userId: string,
): Promise<string> {
  if (userId === "admin") {
    return createLocalAdminRecipe(data);
  }

  const normalized = normalizeRecipeData(data);
  const imageUrl = await resolveImageUrl(normalized.image, userId);
  const uploadedNewImage = isNewlyUploadedImage(normalized.image, imageUrl);
  let recipeId: string | null = null;

  try {
    const recipesTable = supabase.from("recipes") as any;
    const { data: insertedRecipe, error: insertedRecipeError } = await recipesTable
      .insert({
        user_id: userId,
        title: normalized.title,
        description: normalized.description,
        image_url: imageUrl,
        prep_time_min: normalized.prep_time_min,
        servings: normalized.servings,
        is_public: normalized.is_public,
        is_standard: false,
      })
      .select("id")
      .single();

    if (insertedRecipeError || !insertedRecipe) {
      throw insertedRecipeError ?? new Error("Kunne ikke oprette opskriften.");
    }

    recipeId = insertedRecipe.id as string;

    if (normalized.ingredients.length > 0) {
      const { error } = await (supabase.from("ingredients") as any).insert(
        normalized.ingredients.map((ingredient, index) => ({
          recipe_id: recipeId,
          name: ingredient.name,
          amount: ingredient.amount,
          unit: ingredient.unit,
          sort_order: index,
        })),
      );

      if (error) {
        throw error;
      }
    }

    if (normalized.steps.length > 0) {
      const { error } = await (supabase.from("steps") as any).insert(
        normalized.steps.map((step, index) => ({
          recipe_id: recipeId,
          description: step.description,
          timer_seconds: step.timer_seconds,
          sort_order: index,
        })),
      );

      if (error) {
        throw error;
      }
    }

    if (normalized.tags.length > 0) {
      const { error } = await (supabase.from("recipe_tags") as any).insert(
        normalized.tags.map((tag) => ({
          recipe_id: recipeId,
          tag,
        })),
      );

      if (error) {
        throw error;
      }
    }
  } catch (error) {
    if (recipeId) {
      try {
        await supabase
          .from("recipes")
          .delete()
          .eq("id", recipeId)
          .eq("user_id", userId);
      } catch {
        // Keep the original mutation error if rollback misses.
      }
    }

    if (uploadedNewImage && imageUrl) {
      try {
        await cleanupPreviousRecipeImage(imageUrl);
      } catch {
        // Keep the original mutation error if storage cleanup misses.
      }
    }

    throw error;
  }

  notifyRecipeChanged();
  return recipeId;
}

export async function updateRecipe(
  id: string,
  data: RecipeFormData,
  userId?: string,
): Promise<void> {
  if (userId === "admin") {
    await updateLocalAdminRecipe(id, data);
    return;
  }

  const normalized = normalizeRecipeData(data);
  const recipesTable = supabase.from("recipes") as any;
  const { data: existingRecipe, error: existingRecipeError } = await recipesTable
    .select("image_url, user_id")
    .eq("id", id)
    .maybeSingle();

  if (existingRecipeError) {
    throw existingRecipeError;
  }

  if (!existingRecipe) {
    throw new Error("Kunne ikke finde opskriften.");
  }

  if (userId && existingRecipe.user_id !== userId) {
    throw new Error("Du kan ikke redigere denne opskrift.");
  }

  const imageUrl = await resolveImageUrl(normalized.image, userId ?? "user");
  const uploadedNewImage = isNewlyUploadedImage(normalized.image, imageUrl);

  try {
    const [ingredientsDelete, stepsDelete, tagsDelete] = await Promise.all([
      supabase.from("ingredients").delete().eq("recipe_id", id),
      supabase.from("steps").delete().eq("recipe_id", id),
      supabase.from("recipe_tags").delete().eq("recipe_id", id),
    ]);

    if (ingredientsDelete.error) throw ingredientsDelete.error;
    if (stepsDelete.error) throw stepsDelete.error;
    if (tagsDelete.error) throw tagsDelete.error;

    if (normalized.ingredients.length > 0) {
      const { error } = await (supabase.from("ingredients") as any).insert(
        normalized.ingredients.map((ingredient, index) => ({
          recipe_id: id,
          name: ingredient.name,
          amount: ingredient.amount,
          unit: ingredient.unit,
          sort_order: index,
        })),
      );

      if (error) throw error;
    }

    if (normalized.steps.length > 0) {
      const { error } = await (supabase.from("steps") as any).insert(
        normalized.steps.map((step, index) => ({
          recipe_id: id,
          description: step.description,
          timer_seconds: step.timer_seconds,
          sort_order: index,
        })),
      );

      if (error) throw error;
    }

    if (normalized.tags.length > 0) {
      const { error } = await (supabase.from("recipe_tags") as any).insert(
        normalized.tags.map((tag) => ({
          recipe_id: id,
          tag,
        })),
      );

      if (error) throw error;
    }

    let recipeUpdateQuery = recipesTable
      .update({
        title: normalized.title,
        description: normalized.description,
        image_url: imageUrl,
        prep_time_min: normalized.prep_time_min,
        servings: normalized.servings,
        is_public: normalized.is_public,
      })
      .eq("id", id);

    if (userId) {
      recipeUpdateQuery = recipeUpdateQuery.eq("user_id", userId);
    }

    const { error: recipeError } = await recipeUpdateQuery;

    if (recipeError) {
      throw recipeError;
    }

    await cleanupPreviousRecipeImage(existingRecipe.image_url, imageUrl);
  } catch (error) {
    if (uploadedNewImage && imageUrl) {
      try {
        await cleanupPreviousRecipeImage(imageUrl);
      } catch {
        // Keep the original mutation error if storage cleanup misses.
      }
    }

    throw error;
  }

  notifyRecipeChanged();
}

export async function deleteRecipe(id: string, userId?: string): Promise<void> {
  if (userId === "admin") {
    await deleteLocalAdminRecipe(id);
    return;
  }

  const recipesTable = supabase.from("recipes") as any;
  let existingRecipeQuery = recipesTable.select("image_url, user_id").eq("id", id);

  if (userId) {
    existingRecipeQuery = existingRecipeQuery.eq("user_id", userId);
  }

  const { data: existingRecipe, error: existingRecipeError } =
    await existingRecipeQuery.maybeSingle();

  if (existingRecipeError) {
    throw existingRecipeError;
  }

  if (!existingRecipe) {
    throw new Error("Kunne ikke finde opskriften, eller du kan ikke slette den.");
  }

  let savedDeleteQuery = supabase
    .from("saved_recipes")
    .delete()
    .eq("recipe_id", id);

  if (userId) {
    savedDeleteQuery = savedDeleteQuery.eq("user_id", userId);
  }

  const { error: savedError } = await savedDeleteQuery;

  if (savedError) {
    throw savedError;
  }

  let deleteQuery = supabase.from("recipes").delete().eq("id", id);

  if (userId) {
    deleteQuery = deleteQuery.eq("user_id", userId);
  }

  const { error } = await deleteQuery;

  if (error) {
    throw error;
  }

  await cleanupPreviousRecipeImage(existingRecipe?.image_url);

  notifyRecipeChanged();
}
