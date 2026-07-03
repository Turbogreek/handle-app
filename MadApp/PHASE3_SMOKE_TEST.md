# Phase 3 Smoke Test

Use real device and real Supabase users.

## Already Confirmed

- Recipe CRUD works.
- Ingredients, steps, tags, image flows work.
- Blank ingredient/step rows do not block save.
- Pending tag text is saved.
- Image remove/replace/delete cleanup works after Storage policy fix.
- Cross-user private recipe reads are blocked.
- Public recipe reads and saves work.
- `Opdag` shows Oliver's public recipe `agurk` to `test@example.com`.
- `Opdag` search, tag filter, and sorting work.
- Heart/like does not turn on bookmark.
- Like alone does not add public recipes to `Opskrifter`.
- Bookmark adds public recipes to `Opskrifter` / `Gemte`.
- Removing bookmark removes public recipes from `Opskrifter`.
- `agurk` was cleaned back to `like_count = 0` with no saved/liked row for `test@example.com`.
- `Opskrifter` has no pin/like filters or actions.
- `Opskrifter` and `Opdag` scroll layout has no header/card overlap.

## Still To Confirm

- `Opskrifter` starts at top after returning from `Opdag` after bookmarking.
- `Opskrifter` starts at top after switching `Mine` / `Alle` / `Gemte`.
- The brief reset/loading feel is acceptable.
- Floating create button appears only in `Opskrifter`.
- Account icon works in `Opskrifter`, `Opdag`, and `Tilbud`.

## Optional Later

- Clean up or intentionally keep the one old orphan Storage object.

## Phase 4 Note

- Standardopskrifter has started after Phase 3 stabilization.
- `Standard` filter support exists but is hidden until standard recipes exist.
- RLS smoke test confirms authenticated users can read standard recipes but cannot update/delete their recipe, ingredient, step, or tag rows.
