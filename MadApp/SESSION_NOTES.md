# Session Notes

## Read First

- Start with `AGENTS.md`, then `PROJECT_STATUS.md`, `NEXT_STEPS.md`, and `ROADMAP.md`.
- Do not load the whole repo unless the task requires it.
- For Expo/React Native code changes, check Expo SDK 56 docs first.
- Do not start Expo unless the user asks.
- Run `npm exec tsc -- --noEmit` after code changes.

## Latest Session Summary

- Read-only Supabase check found Oliver's public recipe `agurk` ready for the
  remaining Opdag smoke test.
- User removed bookmark and liked `agurk`; Supabase confirms `is_saved = false`,
  `is_starred = true`, and `recipes.like_count = 1`.
- User confirms liked-only `agurk` does not appear in `Opskrifter`.
- User confirms bookmark + like removal makes `agurk` disappear from `Opskrifter`.
- Latest Supabase check confirms `agurk` is clean again: `like_count = 0` and
  no saved/liked row for `test@example.com`.
- Tightened `Opskrifter` membership so legacy `is_pinned` alone no longer pulls
  public recipes into the recipe book.
- Bookmark/like sync now uses silent background refetches, so button taps should
  no longer make the whole list/detail page reload visually.
- `Opskrifter` and `Opdag` now keep existing cards visible during refresh/search
  loading instead of swapping to skeletons.
- `Opskrifter` and `Opdag` now show a compact retry banner when recipe loading
  fails instead of silently looking empty.
- Cleaned the remaining visible mojibake in the recipe tabs; mojibake search
  finds no matches in app/components/lib/locales source.
- Moved the main visible `Opskrifter` and `Opdag` tab copy into `locales/da.json`
  and `locales/en.json`.
- Moved `RecipeCard` fallback copy into locale files and verified interpolation
  with `2 portioner`.
- TypeScript passed after the change.

## Current Test Users

- Real user: Oliver's account exists in Supabase.
- Test user:
  - email: `test@example.com`
  - password: `test`
  - profile name: `test`

## Current Live Data Note

Latest read-only check found this marketplace state:

- 2 auth users.
- 3 recipes.
- 2 public recipes.
- 1 saved/bookmarked row.
- 1 liked row.
- total `recipes.like_count = 1`.

Relevant current path: Oliver owns public recipe `agurk`; `test@example.com`
has no saved/liked row for it after cleanup. One other saved/liked row still
exists elsewhere in live data, so the database is not globally empty.

## Important Implementation Notes

- `saved_recipes.is_saved` means bookmark.
- `saved_recipes.is_starred` means heart/like.
- `recipes.like_count` is maintained from starred rows by database trigger.
- Pinning still exists in schema/hook but is intentionally not exposed in `Opskrifter`.
- Liked-only public recipes must not appear in normal `Opskrifter`.
- Public recipes can appear in `Opskrifter` only when bookmarked/saved.
  `is_pinned` is not a recipe-book inclusion path anymore.
- Local admin recipe CRUD is AsyncStorage-backed and local-only.
- Local admin can use manual image URL fallback for development.

## Tooling Notes

- Normal typecheck command:

```powershell
npm exec tsc -- --noEmit
```

- If PATH is broken, use bundled Node:

```powershell
C:\Users\ot\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe .\node_modules\typescript\bin\tsc --noEmit
```

- Supabase CLI and `psql` may not be in PATH; use Supabase MCP when available.
