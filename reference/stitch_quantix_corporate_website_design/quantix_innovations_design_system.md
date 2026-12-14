---
name: "Quantix Innovations Light Enterprise AI"
description: "A bright, modern, light-mode corporate design system for Quantix Innovations Private Limited, pairing deep navy typography and purple-blue gradient actions with airy pastel surface accents."
---

# Quantix Innovations Design System

## Overview

Quantix Innovations Private Limited is an AI, Data Science, and Enterprise Technology company. The visual system expresses clarity, intelligence, and approachability through a **Corporate / Modern** light-mode aesthetic. Main layouts rest on crisp white (`#FFFFFF`) and airy neutral-tinted surfaces (`#FAF8FF`, `#F8FAFC`), paired with high-contrast deep navy typography (`#131B2E`) and purple-to-blue gradient highlights for primary actions. Each page pairs the core brand identity with a distinct light pastel surface accent—lavender, soft purple, sky blue, pale cyan, mint green, soft peach, light yellow, or very light grey—to give every screen its own subtle atmosphere without breaking visual unity.

## Colors

The palette anchors on deep indigo-violet (`#3525CD`) and ocean blue (`#006398`) for interactive controls and brand emphasis, paired with deep navy (`#131B2E`) for headings and body copy. Eight coordinated pastel surface tokens allow each of the 15 website screens to feature a unique, airy light-mode combination while keeping text contrast above WCAG AA.

- **Primary & Secondary:** Deep indigo-violet (`#3525CD`) and ocean blue (`#006398`) power primary buttons, active nav indicators, and purple-to-blue gradient CTAs.
- **Pastel Surface Accents:** Light lavender, soft purple, sky blue, pale cyan, mint green, soft peach, light yellow, and very light grey provide gentle section differentiation across screens.
- **Readable Neutrals:** Deep navy (`#131B2E`) and slate (`#464555`) ensure effortless legibility on every light surface.

```yaml
colors:
  white: "#FFFFFF"
  lavender: "#F3EEFF"
  soft-purple: "#EDE9FE"
  sky-blue: "#E0F2FE"
  pale-cyan: "#ECFEFF"
  mint-green: "#ECFDF5"
  soft-peach: "#FFF7ED"
  light-yellow: "#FEFCE8"
  light-grey: "#F8FAFC"
  on-pastel: "#131B2E"
  accent-purple: "#4F46E5"
  accent-blue: "#0284C7"
  accent-teal: "#0D9488"
  accent-amber: "#D97706"
  accent-coral: "#EA580C"
  light:
    primary: "#3525CD"
    on-primary: "#FFFFFF"
    primary-container: "#4F46E5"
    on-primary-container: "#FFFFFF"
    secondary: "#006398"
    on-secondary: "#FFFFFF"
    secondary-container: "#E0F2FE"
    on-secondary-container: "#00476E"
    tertiary: "#5C00CA"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#EDE9FE"
    on-tertiary-container: "#3F008E"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    background: "#FFFFFF"
    on-background: "#131B2E"
    surface: "#FAF8FF"
    surface-dim: "#E2E7FF"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8FAFC"
    surface-container: "#F2F3FF"
    surface-container-high: "#EAEDFF"
    surface-container-highest: "#E2E7FF"
    on-surface: "#131B2E"
    surface-variant: "#E3E0F4"
    on-surface-variant: "#464555"
    outline: "#777587"
    outline-variant: "#C7C4D8"
```

## Typography

**Red Hat Text** delivers geometric precision for headlines and section titles, **Instrument Sans** provides clean Neo-Grotesque readability for body copy and navigation, and **Red Hat Mono** supports technical badges, incorporation dates, and metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 60px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Red Hat Text"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.75px
  display-md-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

Desktop-first 12-column grid capped at `1280px` (`max-w-7xl`) with generous horizontal padding (`24px` mobile, `32px` tablet, `48px` desktop) and an 8px spacing rhythm. Mobile viewports collapse multi-column grids cleanly into single-column stacks with a responsive navigation toggle.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-md: 64px
  section-lg: 88px
  page-margin: 32px
```

## Elevation & Depth

Surfaces rely on **Tonal Layering** and **Low-Contrast Outlines** (`1px solid #C7C4D8` or `#E2E7FF`) paired with subtle, airy ambient shadows (`0 8px 30px rgba(19, 27, 46, 0.05)`) on elevated cards and dropdown menus. No dark backgrounds or heavy drop shadows are used.

## Shapes

Generous, friendly rounded corners convey approachable enterprise technology: `16px`–`24px` on feature cards and hero media frames, `12px` on inputs and secondary containers, and `9999px` pill radii on primary CTA buttons and category tags.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated (`150ms`–`250ms` `ease-out`), animating only `transform`, `opacity`, and color on button hovers, dropdown reveals, and card lift states.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Confident, clear, forward-looking, and factual.
- **Accuracy:** Strictly reflect Quantix Innovations Private Limited's real services, incorporation date (`22 August 2022`), and verified contact details without inventing client statistics, testimonials, awards, or percentages.
- **Quotes:** Every screen features one subtle, well-spaced inspirational quote block that complements the page theme without overpowering the primary content.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
