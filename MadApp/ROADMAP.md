# Roadmap

## Goal

MadApp should become a Danish mobile app where users can:

- save and manage their own recipes,
- discover public recipes from others,
- use app-provided standard recipes as inspiration,
- track pantry items,
- compare prices/offers,
- build shopping lists from recipes and pantry data.

## Phase 3 - Stabilize Recipes and Opdag

Status: nearly complete.

Done:

- Supabase auth and local admin mode.
- Recipe CRUD with ingredients, steps, tags, and images.
- Supabase migrations and RLS smoke tests verified.
- Public/private recipes.
- `Opdag` public recipe discovery.
- Bookmark and like are separate.
- `Opskrifter` is a clean recipe book: `Alle`, `Mine`, `Gemte`.
- Like-only public recipes stay out of `Opskrifter`.
- Real-device `Opdag` smoke test passed with `agurk`.
- Shared account icon across visible tabs.
- Floating create button only in `Opskrifter`.
- Main visible copy localized and mojibake cleanup completed.

Remaining:

- Final device feel check for `Opskrifter` top reset/loading after bookmark and filter changes.
- Decide whether to remove or keep the old orphan Storage object.
- Keep polishing small loading/empty/error states when touched.

## Phase 4 - Standardopskrifter

Recommended next phase.

Goal: users can browse app-provided recipes, save them, or copy them into their own recipe book.

Started:

- `Opskrifter` supports a `Standard` filter that appears only when standard recipes exist.
- Supabase currently has `0` standard recipes.
- Existing RLS/grants allow authenticated users to read standard recipes.
- RLS blocks authenticated users from updating/deleting standard recipe data.

Planned:

- Decide seed/ownership model for standard recipes.
- Use `recipes.is_standard` for read-only standard recipes.
- Let users bookmark standard recipes into `Gemte`.
- Add `Lav min egen version` to copy a standard recipe.
- Verify device flow with seeded standard recipes.

## Phase 5 - Community Polish

Goal: make `Opdag` feel like a simple community feed.

Planned:

- Improve author display and public recipe detail UX.
- Show clear public/private status on owned recipes.
- Add report/hide flow for light moderation.
- Consider pagination.
- Keep bookmark and like independent.

## Phase 6 - Lager

Goal: users can track ingredients they already have.

Planned:

- CRUD UI for `pantry_items`.
- Quick add, search, quantity, unit, barcode, expiry date.
- Group by category or expiry.
- Later match pantry items against recipes.

## Phase 7 - Priser/Tilbud

Goal: help users find cheaper ingredients.

Planned:

- Choose data source for Danish supermarket prices/offers.
- Start with a small set of chains.
- Normalize ingredient names.
- Match recipe ingredients to products/offers.
- Show estimated recipe price.

## Phase 8 - Shopping List

Goal: connect recipes, pantry, and prices.

Planned:

- Generate shopping list from recipes.
- Subtract pantry items.
- Group by store/category.
- Mark items as bought and optionally add to pantry.

## Phase 9 - Beta Polish

Goal: prepare for real beta use.

Planned:

- Full auth/recipe/image/community/pantry/prices test pass.
- RLS/security review.
- Performance review with many recipes.
- App icon and splash.
- EAS build setup.
- Internal Android/iOS testing.
