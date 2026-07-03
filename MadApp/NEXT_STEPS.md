# Next Steps

## Immediate

Ask the user to verify on device:

1. `Opskrifter` starts at the top after bookmarking a recipe from `Opdag`.
2. Switching `Mine` / `Alle` / `Gemte` starts at the top and does not feel too slow.
3. Search/tag/sort in `Opskrifter` still starts at the top.
4. Floating create button appears only in `Opskrifter`.
5. Account icon works in `Opskrifter`, `Opdag`, and `Tilbud`.

If any of these fail, inspect only the relevant files first:

- `app/(tabs)/index.tsx`
- `app/(tabs)/opdag.tsx`
- `app/(tabs)/priser.tsx`
- `app/(tabs)/_layout.tsx`
- `components/navigation/AccountMenuButton.tsx`
- `lib/hooks/useRecipes.ts`
- `lib/hooks/useSavedRecipe.ts`

## After Device Verification

Continue **Standardopskrifter**:

1. Decide seed/ownership model for app-provided recipes.
2. Add a small seed set of standard recipes.
3. Verify users can bookmark seeded standard recipes into `Gemte`.
4. Add `Lav min egen version` to copy a standard recipe into the user's own recipe book.

Current foundation: the `Standard` filter is implemented but hidden until standard recipes exist. Supabase currently has `0` standard recipes. RLS now blocks authenticated users from updating/deleting standard recipe rows and their ingredients, steps, and tags.

## Always

- Check Expo SDK 56 docs before Expo/React Native code changes.
- Do not start Expo server unless the user asks.
- Run `npm exec tsc -- --noEmit` after code changes.
- Keep visible UI Danish.
- Keep markdown files short and current after meaningful progress.
