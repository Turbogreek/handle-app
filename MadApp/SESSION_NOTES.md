# SESSION_NOTES

## Fast handoff

- Read this file, `PROJECT_STATUS.md`, and `NEXT_STEPS.md` first
- The app is already functional enough to continue implementing, not just planning
- Current top focus is finishing real-device validation of image edit/remove/cleanup behavior

## Latest confirmed facts

- Real signed-in user can upload a recipe image from phone successfully
- Android emulator gallery flow is unreliable because opening Galleri/Fotos can drop the Expo dev session
- Local admin therefore has a manual image-link fallback in the shared form for development testing
- Auth redirect-back flow now works: protected routes can send users to login and then back to the intended screen
- Edit screen now has:
  - clearer image guidance for keep vs remove
  - delete confirmation before destructive delete

## What not to re-investigate first

- Supabase connection
- missing `profiles` table
- missing Storage bucket/policies
- root auth bounce on `/recipes/...`
- `can real user upload any image at all?` because that is already confirmed on phone

## What to verify next on device

1. Edit recipe with existing image and save without touching image
2. Edit recipe, press `Fjern`, save, confirm image is gone
3. Replace an existing image, then confirm old Storage object is cleaned up
4. Delete a recipe with image, then confirm linked Storage image is cleaned up

## Current implementation shortcuts

- Local admin is for development only
- Local admin recipe CRUD is local-only
- Local admin image-link input is a development fallback, not a production feature
- Save/pin/star remains real-account-only by design

## Useful files

- `app/recipes/create.tsx`
- `app/recipes/[id]/edit.tsx`
- `components/recipes/RecipeForm.tsx`
- `lib/hooks/useRecipeMutations.ts`
- `lib/recipeImages.ts`
- `app/_layout.tsx`
- `app/(auth)/login.tsx`

## Quick commands

- `npm run start`
- `npm exec tsc -- --noEmit`
