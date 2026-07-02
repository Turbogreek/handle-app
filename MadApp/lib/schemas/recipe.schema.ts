import { z } from "zod";

export const recipeImageSchema = z.object({
  uri: z.string().min(1),
  fileName: z.string().optional(),
  mimeType: z.string().optional(),
});

export const recipeSchema = z.object({
  title: z
    .string()
    .min(2, "Titlen skal være mindst 2 tegn")
    .max(100, "Titlen må højst være 100 tegn"),
  description: z
    .string()
    .max(500, "Beskrivelsen må højst være 500 tegn")
    .optional(),
  image: recipeImageSchema.optional(),
  is_public: z.boolean().optional(),
  prep_time_min: z
    .number()
    .positive("Tilberedningstid skal være et positivt tal")
    .optional(),
  servings: z
    .number()
    .int("Portioner skal være et helt tal")
    .min(1, "Der skal være mindst 1 portion")
    .max(100, "Der må højst være 100 portioner"),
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
          message: "Tilføj mindst én ingrediens",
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
          message: "Tilføj mindst ét trin",
        });
      }
    }),
  tags: z.array(z.string()).max(10, "Du kan højst tilføje 10 tags"),
});

export type RecipeFormData = z.infer<typeof recipeSchema>;
