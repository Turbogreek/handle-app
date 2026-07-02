# New Chat Prompt

Copy this into a new chat:

```text
Du skal fortsætte udviklingen af min danske Expo/React Native/Supabase app "MadApp".

Projektet ligger her:
C:\Users\ot\Desktop\handle-app-main\MadApp

Vigtigt: Tag ikke hele projektet i context på én gang. Start kun med at læse:

1. AGENTS.md
2. PROJECT_STATUS.md
3. SESSION_NOTES.md
4. NEXT_STEPS.md
5. ROADMAP.md
6. PHASE3_SMOKE_TEST.md
7. package.json

Arbejdsmåde:

- Tjek Expo SDK 56 docs før Expo/React Native-kodeændringer.
- Start ikke Expo-serveren, medmindre jeg beder om det.
- Rør ikke unrelated ændringer og revert ikke mine ændringer.
- Hold synligt UI på dansk.
- Bevar white/gray/emerald designretningen.
- Efter kodeændringer skal du køre: npm exec tsc -- --noEmit
- Hvis npm/node mangler i PATH, brug fallbacken fra SESSION_NOTES.md.
- Ved Supabase/Auth/RLS/Storage/database-arbejde: brug Supabase MCP/connector hvis tilgængelig, og verificér med konkrete queries/tests.
- Efter meningsfuld fremdrift: opdater relevante markdown-filer.
- Hold markdown-filerne korte og rene. Fjern gammel støj i stedet for at tilføje lange historiske noter.

Kort status:

- Opskriftskernen virker: list/detail/create/edit/delete, ingredienser, trin, tags og billeder.
- Real Supabase auth virker.
- Supabase migrations og RLS smoke tests er verificeret.
- Opdag findes til offentlige opskrifter fra andre brugere.
- Bookmark og like er adskilt:
  - saved_recipes.is_saved = bogmærke / Gemte
  - saved_recipes.is_starred = heart/like / recipes.like_count
- Opskrifter er kun opskriftsbog:
  - filtre: Alle, Mine, Gemte
  - ingen pin/like-filtre eller pin/like-handlinger
  - like alene må ikke få en public opskrift ind i Opskrifter
- Bookmark/like handlinger er smoothere med optimistisk UI og silent background refetch.
- Opskrifter/Opdag beholder kort synlige under refresh og viser retry-banner ved load-fejl.
- Main tab copy og RecipeCard fallback copy ligger nu i locale-filer.

Opdag smoke test status:

- Oliver har public recipe `agurk`.
- `test@example.com` kunne se og like den i Opdag.
- Like tændte ikke bookmark.
- Supabase viste `is_saved = false`, `is_starred = true`, `like_count = 1`.
- Like alene fik ikke `agurk` ind i Opskrifter.
- Bookmark fik den ind i Gemte.
- Fjernelse af bookmark + like fjernede den fra Opskrifter.
- Supabase bekræfter clean final state for `agurk`: `like_count = 0` og ingen saved/liked row for `test@example.com`.

Næste bedste opgave:

1. Bekræft på device at `agurk` stadig findes i Opdag efter cleanup.
2. Test søgning, tag-filter og sortering i Opdag hvis det ikke allerede er gjort.
3. Bekræft at Opskrifter ikke viser pin/like UI.
4. Scroll Opskrifter og Opdag og bekræft at headers ikke overlapper kort.
5. Når Opdag smoke test er helt lukket: fortsæt ROADMAP.md Phase 3 polish eller vælg næste produktspor.

Testbrugere:

- Real user: Oliver
- Test user: test@example.com / test
```
