# Phase 3 Smoke Test

Use a real device and real Supabase users. Do not use local admin for these checks.

## Recipe CRUD

1. Create a recipe with title, description, image, two ingredients, two steps, and a tag.
2. Add one extra blank ingredient row and one extra blank step row before saving.
3. Confirm blank rows do not block save and are not shown afterward.
4. Confirm a typed-but-uncommitted tag is saved.
5. Reopen the recipe and confirm ingredient/step order is preserved.
6. Edit by deleting one ingredient, one step, and one tag.
7. Save and confirm child rows are rewritten correctly.

## Images

1. Edit a recipe with an image and save without changing it; image should remain.
2. Press `Fjern`, save, and confirm `image_url` becomes `null`.
3. Replace an image and confirm the old Storage object is removed.
4. Delete a recipe with an image and confirm the linked Storage object is removed.
5. Note: one old pre-fix orphan Storage object may still exist.

## Opdag / Marketplace

Current target: Oliver's public recipe `agurk`.

1. Oliver publishes a recipe with `Del i Opdag`.
2. `test@example.com` logs in and sees it in `Opdag`.
3. Search, tag filter, and sorting work.
4. Heart/like does not turn on bookmark. Confirmed for `agurk`.
5. `recipes.like_count` increments for the liked recipe. Confirmed: `like_count = 1`.
6. Like alone does not add the recipe to `Opskrifter`. Confirmed on device.
7. Bookmark adds it to `Opskrifter` / `Gemte`. Confirmed on device.
8. Removing bookmark removes it from `Opskrifter`. Confirmed on device.
9. Removing both bookmark and like leaves it visible in `Opdag`.
   Supabase confirms clean final state for `agurk`: `like_count = 0` and no
   saved/liked row for `test@example.com`.
10. `Opskrifter` has no pin or like filters/actions.

## Cross-User Safety

1. Test user cannot see Oliver's private recipes.
2. Test user cannot edit/delete another user's recipe.
3. Test user cannot update/delete another user's ingredients, steps, tags, or saved row.
4. Public reads and saves still work.

## Layout

1. Scroll `Opskrifter`; header/search/filter stay visible and cards do not overlap.
2. Scroll `Opdag`; header/search/filter stay visible and cards do not overlap.

## After Test

- Update `PROJECT_STATUS.md`, `SESSION_NOTES.md`, and `NEXT_STEPS.md`.
- Update `ROADMAP.md` only if product direction changed.
- Run `npm exec tsc -- --noEmit` after any code fix.
