import { z } from "zod";
import { t } from "../i18n";

export const recipeImageSchema = z.object({
  uri: z.string().min(1),
  fileName: z.string().optional(),
  mimeType: z.string().optional(),
});

export const recipeSchema = z.object({
  title: z
    .string()
    .min(2, t("recipes.validation.titleMin"))
    .max(100, t("recipes.validation.titleMax")),
  description: z
    .string()
    .max(500, t("recipes.validation.descriptionMax"))
    .optional(),
  image: recipeImageSchema.optional(),
  is_public: z.boolean().optional(),
  prep_time_min: z
    .number()
    .positive(t("recipes.validation.prepTimePositive"))
    .optional(),
  servings: z
    .number()
    .int(t("recipes.validation.servingsInt"))
    .min(1, t("recipes.validation.servingsMin"))
    .max(100, t("recipes.validation.servingsMax")),
  ingredients: z
    .array(
      z.object({
        name: z.string(),
        amount: z.number().optional(),
        unit: z.string().optional(),
      }),
    )
    .superRefine((ingredients, context) => {
      const hasIngredient = ingredients.some((ingredient) =>
        ingredient.name.trim(),
      );

      if (!hasIngredient) {
        context.addIssue({
          code: "custom",
          message: t("recipes.validation.ingredientsMin"),
        });
      }
    }),
  steps: z
    .array(
      z.object({
        description: z.string(),
        timer_seconds: z.number().optional(),
      }),
    )
    .superRefine((steps, context) => {
      const hasStep = steps.some((step) => step.description.trim());

      if (!hasStep) {
        context.addIssue({
          code: "custom",
          message: t("recipes.validation.stepsMin"),
        });
      }
    }),
  tags: z.array(z.string()).max(10, t("recipes.validation.tagsMax")),
});

export type RecipeFormData = z.infer<typeof recipeSchema>;
