---
version: alpha
name: Gaple Assist
description: Tactical mobile-first game assistant with calm table-inspired surfaces, fast input, and honest probability cues.
colors:
  primary: "#0B1210"
  secondary: "#AAB8B1"
  tertiary: "#39D39F"
  neutral: "#F4F0E7"
  surface-1: "#111A17"
  surface-2: "#17221E"
  surface-3: "#1D2A25"
  on-primary: "#F4F7F5"
  on-surface-muted: "#718078"
  on-tertiary: "#0B1210"
  warning: "#E9B949"
  danger: "#EF6A6A"
  info: "#67A9FF"
  divider: "#2A3833"
  tile-text: "#17201D"
  tile-border: "#D8D1C3"
typography:
  h1:
    fontFamily: Geist Sans
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  h2:
    fontFamily: Geist Sans
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.2
  title-lg:
    fontFamily: Geist Sans
    fontSize: 1.375rem
    fontWeight: 700
    lineHeight: 1.2
  body-md:
    fontFamily: Geist Sans
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
  label-md:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.2
  stat-xl:
    fontFamily: Geist Sans
    fontSize: 1.875rem
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  tile: 12px
  button: 12px
  panel: 16px
  sheet: 20px
  pill: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
components:
  button-primary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    rounded: "{rounded.button}"
    padding: 12px
    height: 52px
  button-primary-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.button}"
    padding: 12px
    height: 52px
  button-secondary:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.button}"
    padding: 12px
    height: 52px
  panel:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.panel}"
    padding: 16px
  bottom-sheet:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sheet}"
    padding: 16px
  domino-tile:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.tile-text}"
    rounded: "{rounded.tile}"
    padding: 8px
  recommendation-strip:
    backgroundColor: "{colors.surface-3}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.panel}"
    padding: 12px
---

## Overview

Gaple Assist should feel like a focused tactical aid sitting beside a real game table, not a casino app and not a generic SaaS dashboard. The visual language is calm, dark, compact, and deliberate. Every screen should prioritize fast one-hand play, clear state changes, and low-friction reading under real match pressure.

The UI should communicate intelligence without overclaiming certainty. Recommendations are framed as estimates, confidence levels, and likely outcomes based on available information. The design must feel trustworthy because it is restrained, legible, and honest.

## Colors

- **Primary (#0B1210):** Deep table-green-black used for the page background and highest-emphasis dark zones.
- **Secondary (#AAB8B1):** Supporting copy, counts, metadata, and tertiary emphasis text.
- **Tertiary (#39D39F):** The only primary interaction accent. Use for selected states, recommended actions, progress, and key buttons.
- **Neutral (#F4F0E7):** Domino body color. It must stay warm and readable against dark surfaces.
- **Surface-1 (#111A17), Surface-2 (#17221E), Surface-3 (#1D2A25):** Layered gameplay surfaces with subtle separation and no decorative gradients.
- **Warning (#E9B949), Danger (#EF6A6A), Info (#67A9FF):** Semantic support colors only. Never let them overpower the main accent.
- **Divider (#2A3833):** Low-noise structural separation for panels, trays, and grouped content.

## Typography

Use Geist Sans or Inter throughout the product. Hierarchy comes from scale, weight, and spacing rather than mixing multiple font families. Gameplay numbers, percentages, and card counts should use tabular numerals so fast comparisons are stable.

Headlines stay compact and direct. Body text should be short and highly scannable. Labels are terse. Avoid oversized marketing copy or decorative display typography.

## Layout

The layout is mobile-first and portrait-first. Screens should fit within a single natural vertical flow, with sticky header and sticky action areas when speed matters. Use the spacing scale conservatively: `sm` and `md` for dense game controls, `lg` and `xl` for separating functional regions.

Critical controls belong low on the screen and must remain reachable with one hand. Use horizontal scrolling for domino rows and board history where necessary, but avoid nested vertical scroll containers on the main game screen.

## Elevation & Depth

Depth should be minimal and functional. Panels may use a very light shadow only to clarify touchability and stacking order. The product must not rely on blur, heavy shadow, glassmorphism, or floating decorative cards.

## Shapes

Corners are soft but controlled: dominoes around 12px, buttons around 12px, panels around 16px, and bottom sheets around 20px at the top edge only. Avoid extremely round “bubble UI” shapes.

## Components

- `button-primary` is reserved for the main action on a given screen, such as starting the game or confirming a move.
- `button-secondary` supports utility actions like undo, review, or lightweight settings.
- `panel` is the default grouping surface for status, setup choices, and summary blocks.
- `bottom-sheet` contains secondary detail such as predictions, move options, or history.
- `domino-tile` mirrors the physical readability of a real domino tile: warm light background, dark pips, subtle border, strong contrast.
- `recommendation-strip` is compact and informational, never a giant hero card.

## Do's and Don'ts

- **Do** keep the experience fast, quiet, and tactically clear.
- **Do** use the accent color mainly for selection, recommendation, and progress states.
- **Do** preserve strong contrast and large tap targets.
- **Do** express uncertainty honestly through confidence labels and explanatory microcopy.
- **Don't** use gradients, glowing neon effects, or decorative gaming motifs.
- **Don't** stack multiple dashboard cards inside cards when one structured panel will do.
- **Don't** hide critical state behind hover.
- **Don't** use promotional copy, fake analytics, or victory claims.