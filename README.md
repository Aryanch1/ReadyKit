# ReadyKit

Packed before you ever need it.

ReadyKit is an emergency preparedness kit builder. Tell it about your household — how many people, how many days to cover, your home type, the risks near you, and who needs extra care — and it builds a personal kit checklist grouped by category, with quantities scaled to people and days and a short why for every item. A readiness score shows how packed you are, and an expiry tracker watches the dates on your water, food and medicine so nothing quietly goes out of date.

Built by Aryanmouli Cherupalli.

> General preparedness information only. Follow official local guidance in a real emergency and call your local emergency number for help now.

## Who it helps

- Families who know they should have a kit but never knew where to start.
- Households with a baby, an older adult, a pet, or daily medication, whose kit needs more than the generic list.
- Anyone whose stored water, food or medicine has expired in a cupboard, unnoticed.

## Features

- **Kit dashboard** — a typographic readiness hero with a big percent number and a segmented readiness bar, a household strip, and category sections (Water, Food, Shelter and Warmth, Medical, Power and Light, Documents, Tools) as sand cards with a colour spine. Check items off in place.
- **Build my kit** — people, days, home type, risk chips (Storm, Flood, Power outage, Earthquake, Wildfire, Winter freeze) and toggles for baby, older adult, pet and medication needs. Results are labelled LIVE AI when the hosted service answers and DEMO when the on-device demo generator answers, and can be added to the checklist in one tap with an in-place confirmation.
- **Item detail** — a full-screen takeover with the quantity, the why behind the item, pack/unpack and remove.
- **Expiry tracker** — water, food and medicine on one timeline with days-left pills; anything inside 30 days is flagged, anything expired is marked.
- **Accounts** — Welcome gate with Continue with Google, Create account (name, email, password, confirm password), Log in with Forgot password, or Continue without an account. Signed in users stay signed in; guest mode is per visit only. Profile editor with picture, display name, password reset and sign out.
- **History** — built kits and tracked dates are saved in Settings for one tap reuse, with a clear history control. Build form selections start fresh every visit.
- **Demo data** — a seeded demo household (4 people, 3 days, storm and power outage, with a pet), a kit at 68 percent packed, and demo expiry dates, all clearly labelled DEMO and clearable in Settings.

## Live web link

Live link coming soon (Vercel deploy is a publish step). The web build is produced with `npx expo export --platform web` and served from `dist` with clean URLs.

## Design

The design lives in [DESIGN.md](DESIGN.md): the "field kit" identity (deep marine #0B3954 + sky #3FA7D6 on warm sand #F7F3EA, Rubik display type, left icon rail navigation, lantern filling refresh motif), tokens, the full screen inventory, the transition plan, and per screen quality and distinctness scores.

Figma: https://www.figma.com/design/d2KI6sTWw3DKujOQC4uV1K (file creation is a publish step); DESIGN.md is the source of truth for this build.

## How to run

### App (Android / iOS / web)

```bash
npm install
npm run start        # Expo dev server
npm run web          # web in the browser
npm run android      # Android (Expo Go or a dev build)
```

iOS runs via Expo Go or the live web app; there is no App Store publication. Android APK builds use the preview profile in `eas.json` or the GitHub Actions workflow in `.github/workflows/build-apk.yml`.

### Backend (Python, Vercel serverless)

```bash
python3 -m py_compile api/kit.py
GEMINI_API_KEY=<redacted>   # server-side only, set in the Vercel project
```

The backend serves `POST /api/kit` with `{ "people": 4, "days": 3, "homeType": "House", "risks": ["Storm"], "needs": ["pet"] }` and returns kit items grouped by category with quantities, a why per item, a note, and a `source` of `live`. Without `GEMINI_API_KEY` it answers 501 and the app uses its on-device demo generator, labelled DEMO. The key is server side only and never appears in app code or this repo.

Firebase accounts are wired in code (platform-split modules, owner-only Firestore rules in `firestore.rules`) but no Firebase project is configured in this build, so the app runs in full local and guest mode with `firebaseConfigured = false` and TODO-READYKIT placeholders.

## Tech stack

React Native + Expo (SDK 58) + TypeScript, one codebase for Android, iOS and web; expo-router; react-native-reanimated and gesture-handler; expo-blur, expo-linear-gradient, expo-haptics; Python serverless backend calling Google Gemini (gemini-3.5-flash-lite) server-side; Firebase Authentication and Firestore (when a project is configured).

## License

MIT License — Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).

© 2026 Aryanmouli Cherupalli
