# Agent Rules

- Before changing Expo or React Native code, check the Expo SDK 56 docs:
  `https://docs.expo.dev/versions/v56.0.0/`
- Do not start the Expo server unless the user asks.
- Keep visible UI Danish.
- Keep the current white/gray/emerald visual direction.
- Do not revert user changes or unrelated work.
- After code changes, run:

```powershell
npm exec tsc -- --noEmit
```

- If `npm` or `node` is missing from PATH, use the bundled Node fallback noted in `SESSION_NOTES.md`.
- For Supabase work, prefer the Supabase MCP/connector and verify with concrete SQL/tests.
- Keep markdown handoff files short and current.
