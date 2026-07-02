# Mappestruktur

## Projekt

- Navn: MadApp
- Stack: Expo SDK 56, React Native, TypeScript, Expo Router, Supabase
- Sprog: dansk-first

## Vigtige Mapper

```text
MadApp/
  app/
    _layout.tsx
    profile.tsx
    (auth)/
      login.tsx
      register.tsx
    (tabs)/
      _layout.tsx
      index.tsx       # Opskrifter
      opdag.tsx       # Public discovery
      priser.tsx      # Offers/prices placeholder
      lager.tsx       # Pantry placeholder
      community.tsx   # Legacy/placeholder
    recipes/
      create.tsx
      [id].tsx
      [id]/edit.tsx
  components/
    recipes/
      RecipeCard.tsx
      RecipeForm.tsx
      IngredientsEditor.tsx
      StepsEditor.tsx
    ui/
  constants/
    theme.ts
  lib/
    supabase.ts
    i18n.ts
    recipeImages.ts
    localAdminRecipes.ts
    recipesSync.ts
    hooks/
      useAuth.ts
      useRecipes.ts
      useRecipeMutations.ts
      useSavedRecipe.ts
    schemas/
      recipe.schema.ts
  locales/
    da.json
    en.json
  supabase/
    migrations/
  types/
    index.ts
    database.types.ts
```

## Navigation

- `Opskrifter`: personal recipe book.
- `Opdag`: public recipes from other users.
- Center create action: create recipe.
- `Tilbud`: future prices/offers area.

## Environment

`.env` should contain:

```env
EXPO_PUBLIC_SUPABASE_URL=https://yqjcixdvfpdxerdusalj.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

Legacy fallback still supported:

```env
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

## Commands

```powershell
npm run start
npm exec tsc -- --noEmit
```

Do not start the dev server unless the user asks.
