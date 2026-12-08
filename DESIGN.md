# ReadyKit — Design

## Identity: "field kit"

A calm, sturdy field manual you would trust in a storm. Deep marine and sky on warm sand; everything reads like labelled kit gear.

- **Layout structure:** left icon rail navigation with content to the right; the home screen is a readiness dashboard (typographic hero, household strip, stacked category cards), not a feed or a lane stack.
- **Navigation pattern:** LEFT ICON RAIL — a narrow 64px marine rail (84px at 840px and up) with a lantern mark, an icon glyph and a tiny label per destination (Kit, Build, Dates, Settings). No bottom bar of any kind.
- **Hero treatment:** typographic readiness hero — a huge Rubik percent number with a SEGMENTED readiness bar (10 segments) under it. No photo hero, no progress ring.
- **Card shapes:** sand cards (#FFFDF7) at 24px radius with a 6px LEFT COLOUR SPINE per category; expiry entries are timeline rows hanging off a vertical line with a status dot.
- **Detail treatment:** full-screen takeover — big type, a short colour spine, the why in large reading type. No overlapping sheet.
- **Display font:** Rubik 700/800 via @expo-google-fonts/rubik — a new family (the previous app used Manrope).
- **Palette:** marine #0B3954 (primary), sky #3FA7D6 (accent), warm sand #F7F3EA (ground), ink #14232E. Category spines: Water #3FA7D6, Food #E8873A, Shelter and Warmth #7A5C9E, Medical #C44536, Power and Light #D9A441, Documents #2E7D5B, Tools #546A7B.
- **Refresh motif:** a lantern filling with light — the header lantern button glows and swells while refreshing; native pull-to-refresh uses the sky tint.

## Tokens

- Spacing: 8pt grid (4/8/16/24/32/48). Radii: cards 24, sheets 36, inputs 22, pills fully round.
- Type: Rubik 800 display (36 compact / 50 wide), Rubik 700 titles, system body with 700 strong weight, 11px tracked labels.
- Buttons: primary = sky-to-marine gradient pill with glow shadow and a spring press to 0.95 plus a light haptic; secondary = frosted marine-soft pill; chips pop (scale bounce) on selection; loading = three bouncing sky dots.
- Glass: two-layer frosted glass (outer view carries background and shadow, inner overflow-hidden view clips the expo-blur layer) for form and settings cards.
- Motion: Reanimated springs for presses and entrances, staggered card rises on the kit screen, the readiness segments fill left to right.

## Full screen inventory

1. **Splash** — sand ground, marine lantern mark (app.json splash).
2. **Welcome** — lantern mark, big Rubik headline, intro, the four standard options (Continue with Google / Create account with name + email + password + confirm / Log in with Forgot password / Continue without an account, per-visit guest), disclaimer at the foot.
3. **Home / Kit** — readiness hero (percent + segmented bar + lantern refresh), marine household strip, DEMO badge when demo data is present, category sand cards with spines and in-place check-off circles, empty state, Build CTA, disclaimer.
4. **Build** — people and days steppers as chips, home type chips, risk chips, four need toggles as switch rows, Build button with bouncing dots while working, result card with LIVE AI / DEMO badge, item rows, Add-to-kit with in-place confirmation and a See my kit button, disclaimer.
5. **Item detail (/item/[id])** — full-screen takeover: spine, category, name, big quantity, why, status, pack/unpack, remove, disclaimer; missing-item state.
6. **Dates** — expiry timeline (dot + card + days-left pill, red under 0 days, amber within 30), add-a-date form (name, kind chips, YYYY-MM-DD), in-place confirmation, remove per row.
7. **Settings** — profile card (avatar, email, sign-in method, display name, picture change, password reset, sign out) or guest card routing to Welcome; household summary; demo data clear; history with one-tap reuse and clear history; help and about with disclaimer.
8. **Help** — disclaimer first, then plain Q&A cards, back to Settings.

## Transition plan

- Rail switches use the stack slide_from_right animation; the active rail pill cross-fades its sky fill.
- Kit cards rise in with a short stagger on first mount; checking an item springs the circle to marine with a check mark and strikes the name.
- Build results fade and rise as one card; the Add button swaps in place to the confirmation text (no navigation surprise).
- The lantern refresh swells and brightens in a loop while a refresh runs, then settles with a spring.
- Item detail is a takeover: it slides in full-screen so the why reads like a field manual page.

## Responsive plan

Breakpoints via useWindowDimensions and theme tokens: under 600 (phones 5 to 7 inch) single column, 64px rail, pad 18; 600 to 840 wider content cap 620, pad 24; 840 to 1280 two-pane (category cards wrap two per row), rail widens to 84px, content cap 980; 1280 and up centred shell, cap 1080, rail 84px. Tap targets stay at least 44px, no horizontal scrolling, layouts reflow on resize, rotation and unfold. Widths to verify on the live build: 360, 390, 430, 600, 840, 1024, 1440 CSS px (local export verified in this build; live check is a publish step).

## Per-screen quality + distinctness (honest self-scores, vs the previous app (#24))

Previous app: ink navy #1B2A4A + tangerine, Manrope, flat navy BOTTOM tab bar, horizontal aisle lanes, big money total hero, basket-filling refresh.

| Screen | Quality /10 | Distinctness /10 | Why |
|---|---|---|---|
| Welcome | 8 | 9 | Lantern mark and sand ground replace the basket and cool paper; same proven account flow. |
| Kit home | 9 | 10 | Left rail, percent hero with segmented bar, spine cards — no lanes, no bottom bar, no money total. |
| Build | 9 | 9 | Household form (risks, need toggles) has no analogue in the previous app; result reads as a kit manifest. |
| Item detail | 8 | 9 | Full-screen takeover vs the previous app's glass card detail. |
| Dates | 9 | 10 | Expiry timeline is a new pattern in the series; nothing in the previous app resembles it. |
| Settings | 8 | 8 | Same account machinery (by design), re-skinned to marine/sand/Rubik with a household summary card. |
| Help | 8 | 8 | Same Q&A card pattern, new content and skin. |

No screen could be mistaken for the previous app: different font, palette, navigation chrome, hero, card language and refresh motif.
