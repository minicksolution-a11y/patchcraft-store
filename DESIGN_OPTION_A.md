---
name: "Parisian Atelier Editorial"
description: "Haute couture Parisian editorial design system for PATCHCRAFT, pairing refined Didone serif typography with warm alabaster surfaces and generous negative space."
---

## Overview

**Parisian Atelier Editorial** channels the quiet luxury of French accessory houses such as Macon & Lesquoy. Designed for discerning collectors and fashion-forward makers, the system treats every embroidered iron-on patch as a miniature wearable artwork.

The aesthetic blends **Minimalism** with **Tactile Craft**: warm alabaster and ivory grounds (`#FCF9F7`), deep charcoal-olive ink (`#090E0B`), and antique bronze-gold accents (`#815433`), punctuated by generous whitespace, delicate hairline rules, and unhurried editorial rhythm.

## Colors

The palette pairs warm Parisian limestone and raw linen neutrals with deep espresso-charcoal ink and burnished bronze-ochre highlights.

```yaml
colors:
  accent: "#815433"
  light:
    primary: "#090E0B"
    on-primary: "#FFFFFF"
    primary-container: "#1F2421"
    on-primary-container: "#DFE4DF"
    secondary: "#815433"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEDE4"
    on-secondary-container: "#4B270A"
    background: "#FCF9F7"
    on-background: "#1C1B1B"
    surface: "#FCF9F7"
    surface-container-low: "#F6F3F2"
    surface-container: "#F0EDEC"
    surface-container-high: "#EBE7E6"
    on-surface: "#1C1B1B"
    on-surface-variant: "#444845"
    outline: "#747874"
    outline-variant: "#C4C7C3"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
  dark:
    primary: "#C3C8C3"
    on-primary: "#2C322E"
    primary-container: "#1F2421"
    on-primary-container: "#DFE4DF"
    secondary: "#F5BA92"
    on-secondary: "#4B270A"
    secondary-container: "#683F20"
    on-secondary-container: "#FFEDE4"
    background: "#131313"
    on-background: "#E5E2E1"
    surface: "#131313"
    surface-container-low: "#1C1B1B"
    surface-container: "#20201F"
    surface-container-high: "#2A2A29"
    on-surface: "#E5E2E1"
    on-surface-variant: "#C4C7C3"
    outline: "#8E928E"
    outline-variant: "#444845"
    error: "#FFB4AB"
    on-error: "#690005"
```

## Typography

**Playfair Display** brings high-contrast Didone editorial elegance to display headlines and section titles. **Raleway** provides airy, geometric clarity for navigation, product metadata, and body copy. **Red Hat Mono** handles pricing, stitch counts, and dimensions with crisp tabular precision.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 64px
    fontWeight: 500
    lineHeight: 70px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Playfair Display"
    fontSize: 44px
    fontWeight: 500
    lineHeight: 50px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Raleway"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0.25px
  body-lg:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0.15px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Raleway"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 1.5px
  label-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.8px
```

## Layout & Spacing

A **Fixed-Max-Width Grid** (1320px container inside 1440px desktop canvas) built on an 8px baseline. Generous vertical section rhythm (96px) and wide 60px page margins create gallery-like breathing room around every patch photograph.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 40px
  section: 80px
  page-margin: 64px
```

## Elevation & Depth

Flat tonal layering with whisper-quiet 1px hairline borders (`outline-variant`). No drop shadows are used on cards or buttons; depth is conveyed through subtle shifts between `surface` (`#FCF9F7`) and `surface-container-low` (`#F6F3F2`).

## Shapes

Sharp, tailored architectural corners (`2px`–`4px`) evoke fine stationery, woven garment labels, and Parisian gallery frames.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 2px
  md: 4px
  lg: 8px
  full: 9999px
```

## Motion & Micro-interaction

Unhurried, silk-smooth transitions. Hover states gently shift ink or scale photography by 2% without abruptness.

```yaml
motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  surface-enter:
    duration: 350ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Poetic yet precise, understated luxury. Uses sentence case for editorial headings and tracked uppercase for micro-labels (`IRON-ON BACKING`, `ATELIER SUR MESURE`). Avoids exclamation marks and promotional hype.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
