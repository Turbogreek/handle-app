# New Chat Prompt

Copy this into a fresh chat:

```text
Du skal fortsaette udviklingen af min danske Expo/React Native/Supabase app "MadApp".

Projekt:
C:\Users\ot\Desktop\handle-app-main\MadApp

Vigtigt: Tag IKKE hele projektet i context paa een gang.

Start med:

1. Koer `git status --short`.
2. Laes kun:
   - AGENTS.md
   - PROJECT_STATUS.md
   - SESSION_NOTES.md
   - NEXT_STEPS.md
   - ROADMAP.md
   - PHASE3_SMOKE_TEST.md
   - package.json

Arbejdsmode:

- Roer ikke unrelated aendringer.
- Der ligger en unrelated aendring i `../.idea/caches/deviceStreaming.xml`; lad den vaere.
- Tjek Expo SDK 56 docs foer Expo/React Native-kodeaendringer.
- Start ikke Expo-serveren, medmindre jeg beder om det.
- Hold synligt UI paa dansk.
- Bevar white/gray/emerald-retningen.
- Efter kodeaendringer: koer `npm exec tsc -- --noEmit`.
- Hvis Node/npm mangler i PATH, brug fallbacken fra SESSION_NOTES.md.
- Ved Supabase/Auth/RLS/Storage/database: brug Supabase MCP/connector hvis muligt og verificer med konkrete queries/tests.
- Efter meningsfuld fremdrift: opdater relevante markdown-filer kort og aktuelt.
- Fjern gammel stoej fra markdown i stedet for at tilfoeje lange historiske noter.

Kort status:

- Opskriftskernen virker: list/detail/create/edit/delete, ingredienser, trin, tags og billeder.
- Real Supabase auth virker.
- Supabase migrations og RLS smoke tests er verificeret.
- `Opdag` viser offentlige opskrifter fra andre brugere.
- `Opdag` smoke-test med `agurk` er bekraeftet paa device.
- Bookmark og like er adskilt:
  - `saved_recipes.is_saved` = bogmaerke / `Gemte`
  - `saved_recipes.is_starred` = heart/like / `recipes.like_count`
- `Opskrifter` er kun opskriftsbog:
  - filtre: `Alle`, `Mine`, `Gemte`
  - ingen pin/like-filtre
  - ingen pin/like-inline-actions
  - like alene maa ikke faa en public opskrift ind i `Opskrifter`
- Synlige tabs er `Opskrifter`, `Opdag`, `Tilbud`.
- Opret opskrift er en floating knap kun i `Opskrifter`.
- Profil/account-ikon findes i `Opskrifter`, `Opdag`, og `Tilbud`.
- Locale/mojibake pass er lavet for de vigtigste app-omraader.
- Phase 4 Standardopskrifter er startet:
  - `Standard` filter er implementeret, men skjult indtil der findes standardopskrifter.
  - Supabase har aktuelt `0` standardopskrifter.
  - RLS blokerer authenticated brugere fra at update/delete standardopskrift-data.
- Seneste checks passer: `npm exec tsc -- --noEmit`.

Naeste step:

1. Faa mig foerst til at verificere paa device, hvis det ikke allerede er gjort:
   - `Opskrifter` starter i toppen efter bogmaerkning fra `Opdag`.
   - skift mellem `Mine` / `Alle` / `Gemte` starter i toppen og foeles ikke for langsomt.
   - search/tag/sort i `Opskrifter` starter i toppen.
   - floating create-knappen er kun i `Opskrifter`.
   - account-ikon virker i `Opskrifter`, `Opdag`, og `Tilbud`.
2. Hvis noget fejler, laes kun relevante filer fra NEXT_STEPS.md og ret smaat.
3. Fortsaet derefter Phase 4 Standardopskrifter:
   - beslut seed/ownership model,
   - tilfoej en lille seed-set,
   - verificer bookmark til `Gemte`,
   - byg `Lav min egen version`.

Testbrugere:

- Real user: Oliver
- Test user: test@example.com / test
```
