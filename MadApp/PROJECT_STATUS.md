# Project Status

MadApp is a Danish Expo SDK 56 / React Native / TypeScript app using Expo Router and Supabase.

## Current Product

- `Opskrifter`: personal recipe book.
  - Filters: `Alle`, `Mine`, `Gemte`.
  - No pin/like filters or pin/like card actions.
  - Public recipes from others appear here only when bookmarked.
- `Opdag`: public recipes from other users.
  - Search, tag filter, and sorting work on device.
  - Bookmark and like are separate actions.
- `Tilbud`: placeholder for future prices/offers.
- Profile/account menu is available from `Opskrifter`, `Opdag`, and `Tilbud`.
- Create recipe action is a floating button only in `Opskrifter`.
- Phase 4 foundation has started:
  - `Opskrifter` can show a `Standard` filter when standard recipes exist.
  - Current Supabase data has `0` standard recipes.
  - Standard recipes are read-only for authenticated users across recipe, ingredient, step, and tag mutations.

## Confirmed Working

- Real Supabase auth and local admin mode.
- Recipe list/detail/create/edit/delete.
- Ingredients, steps, tags, image upload/remove/replace/delete cleanup.
- Extra blank ingredient/step rows do not block save.
- Pending tag text is saved.
- Owner-only edit/delete UI.
- RLS smoke tests passed for private ownership, public reads, public saves, and cross-user blocking.
- `Opdag` real-device smoke passed with Oliver's public recipe `agurk`.
- Like alone does not add a public recipe to `Opskrifter`.
- Bookmark adds a public recipe to `Opskrifter` / `Gemte`; removing bookmark removes it.
- Main visible app copy has been moved to locale files for recipe/detail/form/editor/profile/Tilbud areas.
- Mojibake scan was clean in `app`, `components`, `lib`, and `locales`.
- Latest code checks passed:
  - `npm exec tsc -- --noEmit`
  - `git diff --check` for touched UI files
- Supabase check confirmed `recipes` has RLS, authenticated SELECT grant, and standard-read policy.
- Rollback RLS smoke test confirmed authenticated users can read but cannot update/delete standard recipe data.

## Data Model Notes

- Supabase project: `Madapp` / `yqjcixdvfpdxerdusalj`.
- `saved_recipes.is_saved` = bookmark / appears in `Gemte`.
- `saved_recipes.is_starred` = heart/like / drives `recipes.like_count`.
- `saved_recipes.is_pinned` still exists but is not exposed in `Opskrifter`.
- Migration `20260703095800_read_only_standard_recipes.sql` tightens standard recipe mutation policies.
- One old pre-fix orphan object may still exist in `recipe-images`.

## Current Code Notes

- `app/(tabs)/index.tsx`: `Opskrifter`, floating create button, list top reset.
- `lib/hooks/useRecipes.ts`: recipe reads, filters, and standard-recipe availability check.
- `app/(tabs)/opdag.tsx`: public discovery.
- `app/(tabs)/priser.tsx`: `Tilbud` placeholder.
- `app/(tabs)/_layout.tsx`: visible bottom tabs are `Opskrifter`, `Opdag`, `Tilbud`.
- `components/navigation/AccountMenuButton.tsx`: shared account/profile menu.
- `lib/hooks/useSavedRecipe.ts`: bookmark/like mutations.

## Needs Device Verification

- Final feel of `Opskrifter` list reset after:
  - bookmarking from `Opdag`,
  - switching `Mine` / `Alle` / `Gemte`,
  - search/tag/sort changes.
- Confirm the brief reset/loading feels acceptable.
- Confirm floating create button and account icon remain visually correct.
