# Session Notes

## Read First

Start with:

1. `AGENTS.md`
2. `PROJECT_STATUS.md`
3. `NEXT_STEPS.md`
4. `ROADMAP.md`
5. `PHASE3_SMOKE_TEST.md`
6. `package.json`

Do not load the whole repo unless the task requires it.

## Latest Work

- Started Phase 4 Standardopskrifter foundation.
- Added `Standard` recipe-book filter support, hidden until standard recipes exist.
- Added `useHasStandardRecipes` to check standard recipe availability.
- Confirmed Supabase currently has `0` standard recipes.
- Confirmed `recipes` has RLS, authenticated SELECT grant, and standard-read policy.
- Added migration `20260703095800_read_only_standard_recipes.sql`.
- Applied the policy tightening live via Supabase MCP.
- Rollback smoke test confirmed authenticated users can read standard recipes but cannot update/delete recipe, ingredient, step, or tag rows.
- Latest code check passed:
  - `npm exec tsc -- --noEmit`
- Advisor notes after the change:
  - Security: leaked password protection disabled.
  - Performance: unused indexes and multiple permissive profile SELECT policies.

## Previous Work

- Added shared account/profile menu in `components/navigation/AccountMenuButton.tsx`.
- Added account icon to `Opskrifter`, `Opdag`, and `Tilbud`.
- Hid the previous create tab entry.
- Added floating create button only in `Opskrifter`.
- Adjusted `Opskrifter` list reset so the screen should start at top when returning from other tabs and when filters change.
- `Opskrifter` FlashList uses a reset key based on filter/search/tag/sort.
- Filter/tag/sort changes call `scrollToTop` immediately.
- Tab focus briefly hides the list while forcing top reset to avoid showing an old scroll position.
- Final code checks passed:
  - `npm exec tsc -- --noEmit`
  - `git diff --check` for touched UI files

## Current Device Feedback

- Floating create button appears only in `Opskrifter`.
- Bookmark-from-`Opdag` top reset started working after changes.
- Filter switching still needed tuning; latest code uses reset key without recipe ids to reduce loading/remount feel.
- Next chat should ask the user to verify this latest device feel before starting a new product track.

## Test Users

- Real user: Oliver.
- Test user: `test@example.com` / `test`.

## Tooling

Normal typecheck:

```powershell
npm exec tsc -- --noEmit
```

Fallback if Node/npm is missing from PATH:

```powershell
C:\Users\ot\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe .\node_modules\typescript\bin\tsc --noEmit
```

Use Supabase MCP/connector for Supabase/Auth/RLS/Storage/database work when possible.
