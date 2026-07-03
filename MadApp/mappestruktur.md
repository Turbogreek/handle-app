# Mappestruktur

## Projekt

- Navn: MadApp
- Stack: Expo SDK 56, React Native, TypeScript, Expo Router, Supabase
- UI-sprog: dansk

## Vigtige Filer

```text
MadApp/
  app/
    _layout.tsx
    profile.tsx
    (auth)/
      login.tsx
      register.tsx
    (tabs)/
      _layout.tsx      # bottom tabs
      index.tsx        # Opskrifter
      opdag.tsx        # Opdag
      priser.tsx       # Tilbud
      lager.tsx        # skjult placeholder
      community.tsx    # skjult legacy placeholder
    recipes/
      create.tsx
      [id].tsx
      [id]/edit.tsx
  components/
    navigation/
      AccountMenuButton.tsx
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

- `Opskrifter`: recipe book, filters `Alle`, `Mine`, `Gemte`; `Standard` appears when standard recipes exist.
- `Opdag`: public recipes from other users.
- `Tilbud`: placeholder for prices/offers.
- Floating create button is only in `Opskrifter`.
- Account icon is shared across visible tabs.

## Commands

```powershell
npm exec tsc -- --noEmit
```

Do not start Expo unless the user asks.
