import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Ingredient, RecipeTag, RecipeWithDetails, Step } from "../types";
import { notifyRecipeChanged } from "./recipesSync";
import type { RecipeFormData } from "./schemas/recipe.schema";

const LOCAL_ADMIN_RECIPES_KEY = "madapp-local-admin-recipes-v1";
const LOCAL_ADMIN_USER_ID = "admin";

function createLocalId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeRecipeData(data: RecipeFormData) {
  return {
    title: data.title.trim(),
    description: data.description?.trim() ? data.description.trim() : null,
    image_url: data.image?.uri ?? null,
    prep_time_min: data.prep_time_min ?? null,
    servings: data.servings ?? null,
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
    is_public: !!data.is_public,
  };
}

async function readLocalAdminRecipes() {
  const raw = await AsyncStorage.getItem(LOCAL_ADMIN_RECIPES_KEY);

  if (!raw) {
    return [] as RecipeWithDetails[];
  }

  try {
    const parsed = JSON.parse(raw) as RecipeWithDetails[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalAdminRecipes(recipes: RecipeWithDetails[]) {
  await AsyncStorage.setItem(LOCAL_ADMIN_RECIPES_KEY, JSON.stringify(recipes));
}

function buildIngredients(
  recipeId: string,
  ingredients: ReturnType<typeof normalizeRecipeData>["ingredients"],
): Ingredient[] {
  return ingredients.map((ingredient, index) => ({
    id: createLocalId("ingredient"),
    recipe_id: recipeId,
    name: ingredient.name,
    amount: ingredient.amount,
    unit: ingredient.unit,
    sort_order: index,
  }));
}

function buildSteps(
  recipeId: string,
  steps: ReturnType<typeof normalizeRecipeData>["steps"],
): Step[] {
  return steps.map((step, index) => ({
    id: createLocalId("step"),
    recipe_id: recipeId,
    description: step.description,
    sort_order: index,
    timer_seconds: step.timer_seconds,
  }));
}

function buildTags(
  recipeId: string,
  tags: ReturnType<typeof normalizeRecipeData>["tags"],
): RecipeTag[] {
  return tags.map((tag) => ({
    id: createLocalId("tag"),
    recipe_id: recipeId,
    tag,
  }));
}

export async function listLocalAdminRecipes() {
  return readLocalAdminRecipes();
}

export async function getLocalAdminRecipe(id: string) {
  const recipes = await readLocalAdminRecipes();
  return recipes.find((recipe) => recipe.id === id) ?? null;
}

export async function createLocalAdminRecipe(data: RecipeFormData) {
  const recipes = await readLocalAdminRecipes();
  const normalized = normalizeRecipeData(data);
  const recipeId = createLocalId("recipe");
  const timestamp = new Date().toISOString();

  const recipe: RecipeWithDetails = {
    id: recipeId,
    user_id: LOCAL_ADMIN_USER_ID,
    title: normalized.title,
    description: normalized.description,
    image_url: normalized.image_url,
    prep_time_min: normalized.prep_time_min,
    servings: normalized.servings,
    is_public: normalized.is_public,
    is_standard: false,
    like_count: 0,
    created_at: timestamp,
    updated_at: timestamp,
    ingredients: buildIngredients(recipeId, normalized.ingredients),
    steps: buildSteps(recipeId, normalized.steps),
    tags: buildTags(recipeId, normalized.tags),
  };

  await writeLocalAdminRecipes([recipe, ...recipes]);
  notifyRecipeChanged();

  return recipeId;
}

export async function updateLocalAdminRecipe(id: string, data: RecipeFormData) {
  const recipes = await readLocalAdminRecipes();
  const normalized = normalizeRecipeData(data);

  const nextRecipes = recipes.map((recipe) => {
    if (recipe.id !== id) {
      return recipe;
    }

    return {
      ...recipe,
      title: normalized.title,
      description: normalized.description,
      image_url: normalized.image_url,
      is_public: normalized.is_public,
      prep_time_min: normalized.prep_time_min,
      servings: normalized.servings,
      updated_at: new Date().toISOString(),
      ingredients: buildIngredients(id, normalized.ingredients),
      steps: buildSteps(id, normalized.steps),
      tags: buildTags(id, normalized.tags),
    };
  });

  await writeLocalAdminRecipes(nextRecipes);
  notifyRecipeChanged();
}

export async function deleteLocalAdminRecipe(id: string) {
  const recipes = await readLocalAdminRecipes();
  const nextRecipes = recipes.filter((recipe) => recipe.id !== id);
  await writeLocalAdminRecipes(nextRecipes);
  notifyRecipeChanged();
}
