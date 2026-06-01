# MadApp - Mappestruktur og Projekt Oversigt

## Projekt Info
- **Navn**: MadApp
- **Teknologi**: Expo + React Native + TypeScript
- **Hovedsprog**: Dansk
- **Router**: Expo Router
- **Database**: Supabase

## Folder Structure

```
MadApp/
├── app/                          # Expo Router screens & layouts
│   ├── _layout.tsx              # Root layout (Slot)
│   ├── (auth)/                  # Auth group (Stack layout)
│   │   ├── _layout.tsx          # Auth stack layout
│   │   ├── login.tsx            # Login screen
│   │   └── register.tsx         # Register screen
│   └── (tabs)/                  # Main app group (Tabs layout)
│       ├── _layout.tsx          # Tabs with 4 screens
│       ├── index.tsx            # Opskrifter tab
│       ├── community.tsx        # Community tab
│       ├── lager.tsx            # Lager (inventory) tab
│       └── priser.tsx           # Priser (prices) tab
├── components/                  # Reusable components
│   └── ui/                      # UI components
│       ├── Button.tsx           # Custom button component
│       ├── Input.tsx            # Custom input component
│       └── Card.tsx             # Card container component
├── constants/                   # App constants
│   └── theme.ts                 # Theme configuration
├── lib/                         # Library/utility setup
│   ├── supabase.ts              # Supabase client initialization
│   └── i18n.ts                  # i18n configuration
├── types/                       # TypeScript type definitions
│   └── index.ts                 # App-wide types
├── locales/                     # i18n translation files
│   ├── da.json                  # Danish translations
│   └── en.json                  # English translations
├── app.json                     # Expo configuration
├── package.json                 # Dependencies (with expo-router entry)
└── tsconfig.json                # TypeScript config
```

## Installed Dependencies

### Core
- `expo` ~56.0.8
- `react` 19.2.3
- `react-native` 0.85.3
- `expo-router` ^56.2.8

### Database & Storage
- `@supabase/supabase-js` ^2.106.2
- `@react-native-async-storage/async-storage` ^3.1.1

### Localization
- `expo-localization` ^56.0.6
- `i18n-js` ^4.5.3

### Utilities
- `react-native-url-polyfill` ^3.0.0
- `expo-status-bar` ~56.0.4

### Dev Dependencies
- `@types/react` ~19.2.2
- `typescript` ~6.0.3

## Key Configuration

### app.json
- `scheme: "madapp"` - Deep linking scheme for Expo Router
- SDK: 56 (Latest)

### package.json
- `main: "expo-router/entry"` - Enables Expo Router entry point

## File Purposes

| File | Purpose |
|------|---------|
| `app/_layout.tsx` | Root layout wrapper with Slot |
| `app/(auth)/_layout.tsx` | Auth flow stack layout |
| `app/(tabs)/_layout.tsx` | Main app tabs (4 screens) |
| `components/ui/*.tsx` | Reusable UI components |
| `lib/supabase.ts` | Supabase client (needs API keys in env) |
| `lib/i18n.ts` | i18n setup with Danish default |
| `constants/theme.ts` | Theme/styling constants |
| `types/index.ts` | Shared TypeScript types |
| `locales/*.json` | Translation strings |

## Environment Setup

Add to `.env.local` or `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
```

## Running the App

```bash
# Start dev server
npx expo start

# Options:
# i - iOS Simulator
# a - Android Emulator
# w - Web
# QR code scan with Expo Go
```

## Next Steps (Implementation Roadmap)

1. **Authentication** - Implement Supabase auth in (auth) screens
2. **i18n Integration** - Add Danish/English strings to locales/
3. **Tabs Navigation** - Polish tab bar styling
4. **Recipe Screens** - Build Opskrifter tab with recipe list
5. **Theme System** - Expand constants/theme.ts with colors/fonts
6. **API Integration** - Connect Supabase queries to screens
7. **UI Components** - Expand and style Button, Input, Card components

## Notes
- All screen files are minimal placeholders (View + Text)
- Components are basic but functional
- Supabase client awaits environment variables
- i18n defaults to Danish, falls back to English
- No authentication flow implemented yet
