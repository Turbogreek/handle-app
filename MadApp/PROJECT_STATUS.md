# PROJECT_STATUS

## What this project does

MadApp is a Danish recipe app built with Expo Router, Supabase, and TypeScript. It provides:

- Supabase authentication and session management
- Recipe browsing with search and tag filtering
- Recipe detail navigation
- Saved recipes with pin/star status support
- A Danish-first UI with localization support

## Current state

The app currently has:

- `lib/supabase.ts` for Supabase client configuration
- `lib/hooks/useAuth.ts` for auth session state
- `lib/hooks/useRecipes.ts` for fetching recipe lists and single recipe details
- `components/recipes/RecipeCard.tsx` for recipe previews in the main tab
- `app/(tabs)/index.tsx` implementing the main recipes tab, search, filters, pull-to-refresh, empty state, and FAB
- `app/recipes/_layout.tsx` and `app/recipes/create.tsx` as route placeholders
- `app/recipes/[id].tsx` fully implemented with hero image, servings scaler, ingredients, steps, timer support
- `types/index.ts` with app-level recipe types
- `types/database.types.ts` generated from the Supabase schema
- `lib/i18n.ts` and `locales/da.json`/`locales/en.json` for localization (fixed I18n initialization)

## Major components

- `app/_layout.tsx` — root routing and auth redirect logic
- `app/(tabs)/_layout.tsx` — tab navigation layout
- `app/(tabs)/index.tsx` — main recipes screen
- `app/recipes/[id].tsx` — recipe detail screen with hero image, scaled servings, ingredients, steps, timers
- `lib/hooks/useRecipes.ts` — recipe data loading hooks (useRecipes, useRecipe, useMyRecipes)
- `components/recipes/RecipeCard.tsx` — recipe card UI
- `lib/supabase.ts` — Supabase client and auth persistence
- `types/index.ts` — app type definitions

## Notes

- Saved pin/star actions in detail screen are visual only; backend wiring pending
- The app uses `@shopify/flash-list` for list rendering
- Recipe creation route exists as placeholder
- i18n-js initialized using I18n constructor (not property assignment)
