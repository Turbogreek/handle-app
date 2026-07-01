# PROJECT_STATUS

## Project

MadApp is a Danish Expo Router + Supabase recipe app with:

- recipe list, detail, create, edit, and delete
- real Supabase auth and persistence for signed-in users
- local admin development flow with AsyncStorage-backed recipe CRUD
- saved/pinned/starred recipes for real Supabase users only
- image upload to Supabase Storage for real users
- profile screen backed by the `profiles` table
- custom bottom tabs: `Opskrifter`, center create, `Tilbud`

## Current truth

- `npx tsc --noEmit` has been passing
- `.env` points at the linked Supabase project
- `recipe-images` Storage bucket exists with authenticated write policies
- `profiles` table, RLS, and signup trigger exist in the linked project
- real signed-in image upload is confirmed working on phone
- local admin image testing works through manual image-link fallback when Android emulator gallery breaks Expo
- auth redirects now preserve the originally requested protected route
- edit screen now explains keep-vs-remove image behavior and asks for delete confirmation

## Important behavior

- Real users:
  - recipe CRUD persists to Supabase
  - recipe images upload to Supabase Storage
  - save/pin/star is available
  - profile screen is available

- Local admin:
  - recipe CRUD persists locally in AsyncStorage
  - save/pin/star is not available
  - profile is blocked
  - image testing can use direct image links in create/edit

## Key files

- `app/_layout.tsx` - root auth gating and login redirect preservation
- `app/(auth)/login.tsx` - login + local admin entry
- `app/(tabs)/index.tsx` - main recipes tab
- `app/recipes/[id].tsx` - recipe detail
- `app/recipes/create.tsx` - create flow
- `app/recipes/[id]/edit.tsx` - edit flow + delete confirmation
- `components/recipes/RecipeForm.tsx` - shared form, image handling, admin fallback
- `lib/hooks/useRecipes.ts` - recipe reads
- `lib/hooks/useRecipeMutations.ts` - create/update/delete
- `lib/recipeImages.ts` - Storage upload/remove helpers
- `lib/localAdminRecipes.ts` - local admin persistence

## Confirmed done

- recipe list/detail/create/edit flows
- shared mutation refresh
- local admin local persistence
- root auth gating for recipe routes
- dedicated profile screen
- account sheet from recipe tab
- safer Android image-picker fallback behavior
- local admin manual image-link fallback
- Danish-first visible UI direction

## Still open

- confirm unchanged-image edit on real device
- confirm remove-image flow on real device
- confirm old-image cleanup on replace/delete on real device
- do one more concise sweep of remaining encoded Danish source strings
