# NEXT_STEPS

## Highest priority

1. Hook saved recipe actions to Supabase
   - `saved_recipes` should update when pin/star icons are tapped in detail screen
   - Keep local UI state in sync with the database
   - Implement save/pin toggle in `app/recipes/[id].tsx`

2. Build the recipe creation screen
   - Replace `app/recipes/create.tsx` placeholder with a real form
   - Use `lib/schemas/recipe.schema.ts` for validation
   - Insert new recipes and related ingredients/steps/tags into Supabase

## Next improvements

- Add auth-protected route handling for recipe creation and editing
- Add user profile screen based on `profiles` table
- Add recipe image upload support
- Improve empty state UX and list loading animations

## Maintenance notes

- Keep `types/database.types.ts` in sync with Supabase schema; regenerate after schema changes
- Keep `PROJECT_STATUS.md` and `SESSION_NOTES.md` updated after major changes
