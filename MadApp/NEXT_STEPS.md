# Next Steps

## Immediate Priority

Finish the real-device Opdag smoke test.

Current target: Oliver's public recipe `agurk`.

Confirmed:

- `test@example.com` can like `agurk` without bookmarking it.
- Supabase shows `is_saved = false`, `is_starred = true`, `like_count = 1`.
- Like alone does not add `agurk` to `Opskrifter`.
- User confirmed bookmark + like removal makes `agurk` disappear from `Opskrifter`.
- Supabase confirms clean final state for `agurk`: `like_count = 0` and no
  saved/liked row for `test@example.com`.

Remaining:

1. Confirm `agurk` remains visible in `Opdag`.
2. Test search, tag filter, and sorting if not already done.
3. Confirm `Opskrifter` has no pin or like filters/actions.
4. Scroll `Opskrifter` and `Opdag`; confirm headers stay visible and cards do not overlap.

## If Something Fails

Read only the relevant files first:

- `app/(tabs)/index.tsx`
- `app/(tabs)/opdag.tsx`
- `components/recipes/RecipeCard.tsx`
- `lib/hooks/useRecipes.ts`
- `lib/hooks/useSavedRecipe.ts`
- `lib/hooks/useRecipeMutations.ts`
- `supabase/migrations/20260702103500_public_recipe_marketplace.sql`
- `supabase/migrations/20260702085056_decouple_saved_recipe_bookmarks.sql`

## After Opdag Passes

1. Update `PROJECT_STATUS.md`, `SESSION_NOTES.md`, `NEXT_STEPS.md`, and `PHASE3_SMOKE_TEST.md`.
2. Continue roadmap Phase 3 polish.
3. Then choose the next product track:
   - standard recipes and personal recipe book,
   - community polish,
   - pantry/lager,
   - prices/offers.

## Always Verify

- Run `npm exec tsc -- --noEmit` after code changes.
- Use Supabase MCP for DB/RLS/Storage verification.
- Keep visible UI Danish.
