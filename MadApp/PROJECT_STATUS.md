# Project Status

## App

MadApp is a Danish Expo Router / React Native / TypeScript app backed by Supabase.

The current product focus is a recipe book plus a first public recipe discovery flow.

## Current Product Shape

- `Opskrifter`: personal recipe book.
  - Filters: `Alle`, `Mine`, `Gemte`.
  - No pin or like filters/actions are shown in this tab.
  - Other users' public recipes only appear here when bookmarked/saved.
- `Opdag`: public recipes from other users.
  - Search, tag filtering, sorting.
  - Bookmark and heart/like are independent.
  - Likes update `recipes.like_count`.
- Center create tab: opens recipe creation.
- `Tilbud`: placeholder / later price and offers area.
- Profile screen exists for real Supabase users.
- Local admin mode exists for local recipe CRUD only.

## Confirmed Working

- Real Supabase auth and local admin mode.
- Recipe list, detail, create, edit, delete.
- Ingredients, steps, tags, ordering by `sort_order`.
- Extra blank ingredient/step rows do not block save and are not persisted.
- Pending tag text is included when saving directly.
- Supabase image upload, remove, replace, and delete cleanup works after the Storage SELECT policy fix.
- Auth redirect-back for protected routes.
- Owner-only edit/delete UI.
- Cross-user private read blocking verified with `test@example.com` / `test`.
- Rollback-based live RLS smoke tests passed for private ownership, public reads, public saves, and cross-user blocking.
- Static top sections for `Opskrifter` and `Opdag`; no FlashList sticky header workaround.
- `Opskrifter` recipe-book inclusion uses owner, standard recipe, or `saved_recipes.is_saved`.
  Legacy `is_pinned` alone no longer pulls public recipes into the recipe book.
- Bookmark/like sync now refreshes lists/details in the background instead of blanking the page.
- `Opskrifter` and `Opdag` keep existing cards visible during refresh; skeletons are only for first empty load.
- `Opskrifter` and `Opdag` show a compact retry banner if recipe loading fails.
- Visible mojibake found in the recipe tabs has been cleaned up.
- Main visible `Opskrifter` and `Opdag` tab copy has been moved into locale files.
- Main `RecipeCard` fallback copy now uses locale files.
- TypeScript passes after the latest UI/product changes.

## Supabase State

Linked project: `Madapp` / `yqjcixdvfpdxerdusalj`.

Applied recipe/community migrations:

- `20260701090106_recipe_core_tables.sql`
- `20260701090148_revoke_anon_recipe_core_grants.sql`
- `20260701090528_tighten_authenticated_recipe_core_grants.sql`
- `20260702085800_add_recipe_images_select_policy.sql`
- `20260702103500_public_recipe_marketplace.sql`
- `20260702085056_decouple_saved_recipe_bookmarks.sql`

Current data model notes:

- `saved_recipes.is_saved` = bookmark / appears in `Gemte`.
- `saved_recipes.is_starred` = heart/like for Opdag and drives `recipes.like_count`.
- `saved_recipes.is_pinned` still exists in schema but is not exposed in `Opskrifter`.
- One old pre-fix orphan object remains in `recipe-images`.

## Still Needs Device Verification

- `NEW_CHAT_PROMPT.md` is current and ready to paste into a fresh chat.
- Final Opdag smoke test in the desired direction:
  Oliver publishes, `test@example.com` discovers, likes, bookmarks, unlikes/unbookmarks.
- Current live setup has Oliver's public recipe `agurk` ready for final Opdag checks.
- Confirmed: like alone does not add Oliver's public recipe to `Opskrifter`;
  Supabase shows `is_saved = false`, `is_starred = true`, `like_count = 1`.
- Confirmed on device: bookmark controls `Gemte`, and removing bookmark + like
  removes the public recipe from `Opskrifter`.
- Supabase confirms the final cleaned `agurk` state: `like_count = 0` and no
  saved/liked row for `test@example.com`.
- Confirm `Opskrifter` has no pin/like filters or actions.
- Confirm static headers on real device.
- Optional: decide whether to clean the one old orphan Storage object.

## Key Files

- `app/(tabs)/index.tsx` - Opskrifter tab.
- `app/(tabs)/opdag.tsx` - Opdag tab.
- `app/(tabs)/_layout.tsx` - bottom tab navigation.
- `app/recipes/[id].tsx` - recipe detail.
- `app/recipes/create.tsx` - create flow.
- `app/recipes/[id]/edit.tsx` - edit/delete flow.
- `components/recipes/RecipeCard.tsx` - recipe cards.
- `components/recipes/RecipeForm.tsx` - shared create/edit form.
- `lib/hooks/useRecipes.ts` - recipe reads and filters.
- `lib/hooks/useSavedRecipe.ts` - bookmark/like/pin saved row mutations.
- `lib/hooks/useRecipeMutations.ts` - create/update/delete.
- `lib/recipeImages.ts` - Storage upload/remove helpers.
- `types/database.types.ts` - Supabase generated-ish types.
