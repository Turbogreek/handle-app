import { z } from 'zod';

export const recipeSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(100, 'Title must be at most 100 characters'),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
  prep_time_min: z.number().positive('Preparation time must be a positive number').optional(),
  servings: z.number().int('Servings must be a whole number').min(1, 'Servings must be at least 1').max(100, 'Servings must be at most 100'),
  ingredients: z.array(
    z.object({
      name: z.string().min(1, 'Ingredient name is required'),
      amount: z.number().optional(),
      unit: z.string().optional(),
    }),
  ),
  steps: z.array(
    z.object({
      description: z.string().min(1, 'Step description is required'),
      timer_seconds: z.number().optional(),
    }),
  ),
  tags: z.array(z.string()).max(10, 'No more than 10 tags are allowed'),
});

export type RecipeFormData = z.infer<typeof recipeSchema>;
