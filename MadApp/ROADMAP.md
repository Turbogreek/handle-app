# Roadmap

## Product Goal

MadApp should become a Danish mobile app where users can:

- keep their own recipe book,
- discover and save public recipes from other users,
- later use standard recipes as a starting point,
- later track pantry items,
- later compare ingredient prices and offers from Danish supermarkets.

## Current Phase: Phase 3 - Stabilize Recipes and Opdag

Goal: the recipe core and first discovery flow should feel reliable on a real phone.

### Done

- Supabase auth and local admin mode.
- Recipe CRUD with ingredients, steps, tags, images.
- Supabase recipe-core migrations applied and verified.
- RLS smoke tests passed for ownership and public-read behavior.
- Image upload/remove/replace/delete cleanup works after Storage SELECT policy.
- `Opdag` tab exists for public recipes.
- Public/private recipe toggle exists in create/edit.
- Bookmark and like are decoupled.
- `Opskrifter` is a clean recipe book tab:
  - filters: `Alle`, `Mine`, `Gemte`,
  - no pin or like UI.

### Still To Finish

- Final real-device Opdag smoke test.
- Confirm static headers and card scrolling on device.
- Clean up or intentionally keep the one old orphan Storage object.
- Polish loading, empty, and error states.
- Move remaining hardcoded UI strings into locale files where useful.

## Phase 4 - Standard Recipes

Goal: users can start from app-provided recipes and save or adapt them.

Planned work:

- Decide how standard recipes are owned/seeded.
- Use `recipes.is_standard` for read-only standard recipes.
- Add `Standard` filter to `Opskrifter` when data exists.
- Let users save standard recipes to `Gemte`.
- Add "Lav min egen version" to copy a standard recipe into the user's own recipes.
- Verify RLS so users cannot edit/delete standard recipes.

## Phase 5 - Community Polish

Goal: make Opdag feel like a simple community feed.

Planned work:

- Improve author display and public recipe detail UX.
- Add clear public/private status on owned recipes.
- Add report/hide flow for light moderation.
- Consider pagination for public recipes.
- Keep bookmark and like independent.
- Keep liked-only recipes out of `Opskrifter`.

## Phase 6 - Lager

Goal: users can track ingredients they already have.

Planned work:

- Build CRUD UI for `pantry_items`.
- Add quick add, search, quantity, unit, barcode, expiry date.
- Group by category or expiry.
- Later match pantry items against recipes.

## Phase 7 - Prices and Offers

Goal: help users find cheaper ingredients.

Planned work:

- Choose data source for Danish supermarket prices/offers.
- Start with a small set of chains.
- Normalize ingredient names.
- Match recipe ingredients to products/offers.
- Show estimated recipe price and relevant offers.

## Phase 8 - Shopping List

Goal: connect recipes, pantry, and prices.

Planned work:

- Generate shopping list from one or more recipes.
- Subtract pantry items.
- Group by store/category.
- Mark items as bought and optionally add them to pantry.

## Phase 9 - Beta Polish

Goal: app is ready for real beta use.

Planned work:

- Full auth/recipe/image/community/pantry/prices test pass.
- RLS/security review.
- Performance review with many recipes.
- App icon and splash.
- EAS build setup.
- Internal Android/iOS testing.

## Recommended Next Product Decision

After the Opdag smoke test passes, choose between:

1. Standard recipes, because they strengthen the recipe-book concept.
2. Community polish, because Opdag is already partially built.
3. Lager, because it sets up later shopping and price features.
