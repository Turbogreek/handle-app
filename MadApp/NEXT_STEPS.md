# NEXT_STEPS

## Right now

1. Finish real-device image flow validation
   - Confirm edit without changing image keeps the existing image
   - Confirm `Fjern` + save actually removes the image from the recipe
   - Confirm replace-image flow removes the old Storage file as expected
   - Confirm recipe delete also cleans up any linked Storage image

2. Keep auth-protected flow polish moving
   - Sanity-check any remaining real-account-only actions when signed out or in local admin mode
   - Keep local admin create/edit usable for development without pretending it is the same as a real account
   - Preserve redirect-back behavior when auth sends the user to `/login`

3. Do a focused Danish/UI cleanup pass
   - Sweep remaining mojibake/encoded strings in recipe create/edit files and any older screens still showing them in source
   - Keep all visible UI in Danish
   - Preserve the current white/gray/emerald visual direction

## After that

- Review tab spacing, cards, and top-of-screen layout on a real device with more data
- Expand profile/account only after recipe and image flows feel solid
- Consider whether local admin should get any extra read-only hints once the production image flow is fully validated

## Notes

- Real signed-in image upload is confirmed working on phone as of the latest session
- Emulator gallery flow is not trustworthy on some Android setups because opening Galleri/Fotos can drop the Expo dev connection
- Local admin therefore has a manual image-link fallback for development testing
- Update `PROJECT_STATUS.md` and `SESSION_NOTES.md` after meaningful progress
