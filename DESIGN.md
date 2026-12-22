---
name: MyFarzam Fleet Telematics
description: Industrial luxury fleet IoT, GPS tracking, and telematics design language
colors:
  primary: "#F26422"
  primary-hover: "#D95114"
  primary-glow: "#FF7B3D"
  secondary: "#102333"
  secondary-surface: "#0E1F2A"
  canvas-bg: "#EFF2F6"
  canvas-elevated: "#F6F8FB"
  surface-obsidian: "#07111A"
  surface-dark-tray: "#0A1823"
  surface-card: "#FFFFFF"
  telemetry-cyan: "#38BDF8"
  telemetry-emerald: "#10B981"
  text-primary: "#0E1F2A"
  text-secondary: "#526574"
  text-muted: "#8395A4"
  text-on-dark: "#FFFFFF"
typography:
  display:
    fontFamily: "Peyda, Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 900
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Peyda, Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 800
    lineHeight: 1.3
  title:
    fontFamily: "Peyda, Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "Peyda, Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 500
    lineHeight: 1.75
  label:
    fontFamily: "Peyda, Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 800
    letterSpacing: "0.02em"
rounded:
  outer: "36px"
  notch: "34px"
  card: "22px"
  pill: "9999px"
  sm: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.text-on-dark}"
    rounded: "{rounded.pill}"
    padding: "10px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.text-on-dark}"
    rounded: "{rounded.pill}"
    padding: "10px 24px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.text-on-dark}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  card-neumorphic:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.card}"
    padding: "24px"
  badge-recessed:
    backgroundColor: "{colors.surface-dark-tray}"
    textColor: "{colors.primary-glow}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
---

# Design System: MyFarzam Fleet Telematics

## Overview

**Creative North Star: "The Kinetic Industrial Sanctuary"**

MyFarzam is an industrial luxury telematics and IoT fleet management design system. It balances deep automotive engineering precision with tactile consumer luxury. The interface operates on dual complementary layers: an alabaster, calm, neumorphic light ground canvas for administrative clarity, paired with sculpted, dark petrol-navy stages (`#102333`) featuring multi-layered 3D glassmorphic telemetry slabs, prismatic edge refractions, and kinetic vehicle tracking pulses.

Typography is anchored in native Persian `Peyda` with high optical weight contrast, tight architectural leading, and strict bidirectional `<bdi>` isolation for English brand tokens (`MyFarzam`, `GPS`). Visual hierarchy is non-negotiable: primary kinetic orange is treated as a rare energy catalyst, drawing instant attention to actionable telematics states and high-priority operations without visual fatigue.

**Key Characteristics:**
- **Asymmetric Architectural Curves:** Fluid, mathematically continuous S-curves and concave logo notches housing brand assets.
- **Sculpted 3D Typography:** Multi-layered specular highlights, deep extruded shadows (`.ds-text-sculpted-dark`, `.ds-text-orange-3d`), and precise Persian typographic rhythm.
- **Authentic Glassmorphism & Refraction:** Frosted obsidian backplates (`backdrop-filter: blur(24px)`), 1px specular bevel rims (`inset 0 1px 1px rgba(255,255,255,0.22)`), and clean transparent alpha channels.
- **RTL-Native Telematics Geometry:** Native right-to-left layout with full bidirectional isolation, preserving metric numbers, Latin acronyms, and Persian punctuation order without layout jitter.

---

## Colors

The palette is rooted in dark petrol navy, calm alabaster neumorphism, and high-energy kinetic brand orange.

### Primary
- **Brand Orange** (`#F26422`): Primary interactive accent, active navigation states, kinetic CTA buttons, and real-time radar pulses.
- **Brand Orange Glow** (`#FF7B3D`): Gradient start for protruding pills, hover highlights, and active breadcrumb indicators.
- **Brand Orange Deep** (`#D95114`): Pressed/active button states and depth extrusion bases.

### Secondary
- **Petrol Navy (Dark Brand Anchor)** (`#102333`): Deep luxury dark navy used for hero curved stages, glass backplates, and main dark UI cards.
- **Deep Obsidian Surface** (`#07111A`): Ground background for dark showcase sections and dialog backdrops.
- **Petrol Trench** (`#0A1823` / `#0E1F2A`): Recessed trays and sunkenwells on dark surfaces.

### Tertiary (Telemetry & Status Accents)
- **Telemetry Cyan** (`#38BDF8`): Live telemetry readouts, specular edge refractions, battery voltage analysis, and secondary icon highlights.
- **Emerald Active** (`#10B981`): Active hardware status, moving vehicle indicators, and online tracker states.

### Neutral
- **Alabaster Canvas** (`#EFF2F6`): Calm, light ambient foundation for the global web application and content body.
- **Elevated Canvas** (`#F6F8FB`): Slightly lifted ground for neumorphic trays and section dividers.
- **Ink Primary** (`#0E1F2A`): High-contrast primary text on light alabaster surfaces.
- **Slate Secondary** (`#526574`): Explanatory body text, subtitles, and secondary navigation labels.
- **Slate Muted** (`#8395A4`): Auxiliary captions, inactive tabs, and telemetry unit labels.
- **Pure White** (`#FFFFFF`): Text and embossed highlights on dark petrol surfaces.

### Named Rules
**The Orange Catalyst Rule.** The primary kinetic orange accent is used on ≤10% of any given screen. Its rarity is what gives it commanding urgency; it must never be diluted as a general background color.
**The Dual-Ground Rule.** Interactive surfaces are strictly divided: light alabaster uses soft neumorphic debossing and protrusion; dark petrol surfaces use frosted glassmorphism with specular bevel rims.

---

## Typography

**Display Font:** `Peyda` (fallback: `Plus Jakarta Sans`, `system-ui`, sans-serif)  
**Body Font:** `Peyda` (fallback: `system-ui`, sans-serif)  
**Telemetry/Mono Font:** `JetBrains Mono` (tabular numbers, coordinate streams)

**Character:** Commanding, geometric Persian letterforms with heavy optical weight, sculpted letterpress depths, and tight architectural leading.

### Hierarchy
- **Display** (`Peyda Black 900`, `2.0rem - 2.5rem`, `leading: 1.25`, `letter-spacing: -0.02em`): Hero headlines on curved dark stages, utilizing `.ds-text-sculpted-dark`.
- **Headline** (`Peyda ExtraBold 800`, `1.5rem - 1.85rem`, `leading: 1.3`): Section titles, modal headers, utilizing `.ds-text-embossed-light`.
- **Title** (`Peyda Bold 700`, `1.15rem - 1.35rem`, `leading: 1.4`): Card headings, report names, hardware pillar titles.
- **Body** (`Peyda Medium 500`, `0.875rem - 0.95rem`, `leading: 1.75`): Descriptive copy, feature explanations, form labels. Max line length: 65–75ch.
- **Label / Metric** (`Peyda ExtraBold 800`, `0.75rem - 0.85rem`, `leading: 1`): Status badges, breadcrumb tags, telemetry units, tabular digits.

### Named Rules
**The BDI Isolation Rule.** Any foreign Latin acronym or brand name (`MyFarzam`, `GPS`, `OBD`, `GSM`) embedded inside RTL Persian text must be isolated within `<bdi>` to preserve strictly correct punctuation and bidirectional reading order.
**The Sculpted Leading Rule.** Multi-line display headings must use tight sculpted leading (`leading-[1.25] sm:leading-[1.28]`) so headings read as a unified architectural unit rather than sparse body lines.

---

## Layout

- **Max Container:** `1380px` centered with responsive horizontal padding (`px-4 sm:px-6`).
- **Curved Hero Notch:** Top-right asymmetric concave SVG notch (`notchWidth: 230px`, `notchHeight: 84px`, `notchRadius: 42px` on desktop; `138px × 60px` on mobile).
- **Grid System:** 12-column responsive grid (`grid-cols-1 lg:grid-cols-12`) with `gap-6` to `gap-8`.
- **Mobile Safe Bounds:** 390px mobile viewport requires minimum 24px-28px side margins to ensure zero character clipping on curved SVG containers.

---

## Elevation & Depth

The system uses a hybrid elevation model: Neumorphic tactile relief on light canvas surfaces, and high-refraction glassmorphism on dark petrol surfaces.

### Shadow Vocabulary
- **Neumorphic Card** (`box-shadow: 0 12px 24px -6px rgba(16, 35, 51, 0.09), inset 0 1.5px 0 rgba(255, 255, 255, 1)`): Resting state for content cards on alabaster ground.
- **Neumorphic Card Hover** (`box-shadow: 0 22px 38px -8px rgba(16, 35, 51, 0.15), 0 6px 14px -3px rgba(242, 100, 34, 0.12), inset 0 2px 0 rgba(255, 255, 255, 1)`): Interactive hover state with subtle orange warmth.
- **Recessed Well (Sunken Dish)** (`box-shadow: inset 0 3px 6px rgba(16, 35, 51, 0.11), inset 0 1px 2px rgba(16, 35, 51, 0.08), 0 1px 0 rgba(255, 255, 255, 0.9)`): Debossed containers for inputs, badges, and toggle tracks.
- **Dark Recessed Well** (`box-shadow: inset 0 3px 7px rgba(0, 0, 0, 0.65), 0 1px 0 rgba(255, 255, 255, 0.08)`): Sunken dark glass wells on dark hero stages.
- **Protruding Pill** (`box-shadow: 0 14px 28px -6px rgba(16, 35, 51, 0.25), inset 0 1.5px 0 rgba(255, 255, 255, 0.35)`): Tactile 3D pop for primary orange CTA buttons.
- **Architectural Navbar Glass** (`background: rgba(10, 24, 35, 0.55); backdrop-filter: blur(24px); box-shadow: 0 20px 45px rgba(5, 13, 20, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.22)`): Floating frosted navigation bar.

---

## Shapes

- **Outer Stage Radius:** `36px` (`var(--ds-radius-outer)`) for curved hero sections.
- **Concave Notch Radius:** `34px - 42px` (`var(--ds-radius-notch)`) for brand emblem housing.
- **Card Radius:** `22px` (`var(--ds-radius-card)`) for primary content blocks.
- **Button / Tag Radius:** `9999px` (`rounded-full`) for pills, badges, and primary action buttons.
- **Small Control Radius:** `8px - 12px` for form inputs, chips, and table cells.

---

## Components

### 1. Primary Action Button (`button-primary`)
Protruding 3D kinetic pill with top specular reflection, subtle bottom extrusion, and dynamic hover lift.
- **Default:** `bg-gradient-to-l from-[#FF7B3D] to-[#F26422]`, white bold text, `rounded-full`, shadow depth.
- **Hover:** `-translate-y-0.5`, brightness boost, shadow bloom.

### 2. Secondary Glass Button (`button-secondary`)
Dark recessed well with subtle border rim and sky-blue micro-interaction icon translation.
- **Default:** `ds-dark-recessed-well`, border `border-white/15`, text `white`, icon `text-[#38BDF8]`.
- **Hover:** `group-hover:-translate-x-1`, background `hover:bg-white/15`.

### 3. Neumorphic Content Card (`card-neumorphic`)
Dual-cast shadow card on alabaster background with crisp top specular bevel.
- **Structure:** `ds-neumorphic-card`, padding `p-6 sm:p-8`, border `border-white`.

### 4. Recessed Status Badge (`badge-recessed`)
Sunken dark pill with pulsating kinetic status dot and brand orange label.
- **Structure:** `ds-dark-recessed-well`, rounded `rounded-full`, border `border-white/10`, inner shadow.

### 5. Curved SubPage Header (`SubPageCurvedHeader`)
Asymmetric SVG curved container with top-right brand emblem notch, floating world map vector backdrop (`opacity: 0.16`), and typeset RTL typography.

### 6. Kinetic 3D Glass Showcase (`SoftwareGlass3DHero`)
Multi-layered floating glass slabs with authentic refraction, cyan reflections, and physics-based spring return.

---

## Do's and Don'ts

### Do:
- **Do** wrap every Latin acronym or brand name (`MyFarzam`, `GPS`, `GSM`) in `<bdi>` when placed inside Persian text.
- **Do** reserve the primary orange accent (`#F26422`) for interactive CTAs, pulsing alerts, and active indicators (≤10% area).
- **Do** use `aspect-[888/535]` and `object-contain` for telemetry simulator screens to prevent UI cropping under frames.
- **Do** pair dark petrol stages with frosted glass panels and 1px specular bevel rims (`ring-1 ring-white/10`).
- **Do** apply `text-wrap: balance` on headings and `text-wrap: pretty` on body descriptions.

### Don't:
- **Don't** use generic purple-blue tech gradients or default flat cards.
- **Don't** allow Persian punctuation like `؛` or `:` to clump awkwardly next to English words without proper spacing or direction isolation.
- **Don't** put heavy dark inset shadows on light text that obscure character legibility.
- **Don't** allow mobile content to exceed 330px width without safe 24px-28px side margins on curved containers.
- **Don't** use generic Inter or Roboto fonts for Persian copy; strictly enforce `Peyda`.
