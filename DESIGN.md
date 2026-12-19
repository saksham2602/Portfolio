---
name: Saksham Bhatia — Portfolio
description: Swiss Grid in Motion. International Typographic Style posters, rebuilt as a motion portfolio.
colors:
  paper: "#F0F0ED"
  ink: "#0D0D0C"
  ink-soft: "#55554F"
  rule: "#CFCFCA"
  signal: "#CDF23E"
  paper-dark: "#0E0E0D"
  ink-dark: "#EDEDEA"
  ink-soft-dark: "#9B9B95"
  rule-dark: "#2B2B28"
typography:
  hero:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(4.5rem, 22vw, 26rem)"
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: "-0.055em"
  display:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(4.5rem, 19vw, 19rem)"
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: "-0.055em"
  headline:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(2.5rem, 6.5vw, 6rem)"
    fontWeight: 650
    lineHeight: 0.92
    letterSpacing: "-0.045em"
  subhead:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(2.25rem, 4.6vw, 4.5rem)"
    fontWeight: 650
    lineHeight: 0.95
    letterSpacing: "-0.045em"
  readout:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.75rem)"
    fontWeight: 650
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.375rem, 2.2vw, 1.875rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.005em"
  label:
    fontFamily: "Geist, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.3
  data:
    fontFamily: "'Geist Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 450
    fontFeature: "'tnum'"
rounded:
  none: "0px"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 2vw, 28px)"
  margin: "clamp(16px, 3vw, 48px)"
  section: "clamp(96px, 14vw, 200px)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "14px 22px"
  button-signal:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "14px 22px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "13px 21px"
---

# Design System: Saksham Bhatia — Portfolio

## Overview

**Creative North Star: "The Concert Poster That Ships"**

The site is a series of International Typographic Style posters, the Zurich school of the 1950s and 60s: one strict grid, enormous tight grotesk lettering, flush-left ragged-right text, rules instead of boxes, and one signal colour against black and paper. Each poster carries one shipped system, and motion is how the poster assembles itself: lines unmask, rules draw, numbers roll, and diagrams run their mechanism.

Nothing decorates. Every mark is type, a rule, a number or a diagram of a real mechanism. Interaction borrows the precise micro-motion of Skiper UI and the Vercel/Rauno lineage: text that rolls on hover, a status pill that expands like a dynamic island, sticky panels that stack, and a theme switch that wipes the page in a circle.

**Key Characteristics:**
- 12-column grid, visible in the alignment and occasionally drawn as hairlines.
- Display type set edge to edge, tracking around -0.05em, line-height under 0.9.
- Paper and ink, plus one signal lime taken from the chevron wall in the profile photo.
- Rules (1px) separate everything; no cards with shadows, no rounded panels, no glass.
- Diagrams are authored SVG that demonstrate each mechanism, labelled as illustrations.

## Colors

Restrained ground with one committed signal: lime owns whole regions when it appears, never sprinkled.

### Primary
- **Chevron Lime** (#CDF23E): the full ground of the Systems section, the primary call-to-action fill, the active state of diagrams. Always carries ink type; never used as text on paper.

### Neutral
- **Poster Paper** (#F0F0ED): light ground. A cool neutral, deliberately not cream.
- **Press Ink** (#0D0D0C): type, rules at full strength, primary buttons, the System panels.
- **Soft Ink** (#55554F): secondary text on paper (6.9:1).
- **Hairline** (#CFCFCA): 1px rules and dividers on paper.
- Dark theme swaps paper and ink (#0E0E0D ground, #EDEDEA type, #9B9B95 secondary, #2B2B28 rules). Lime is unchanged.

### Named Rules
**The One Signal Rule.** Lime is the only hue. No gradients, no second accent, no glow.
**The Ink-on-Lime Rule.** Lime surfaces always carry Press Ink, in both themes.

## Typography

**Display / Body Font:** Geist (variable, 300–800), fallback Helvetica Neue, Arial.
**Data Font:** Geist Mono, only for dates, counts, endpoints, versions and other measurements.

**Why Geist:** it is Vercel's typeface, the lineage Skiper UI (the brief's reference) descends from; it is a deliberate tie, not a default.

**Character:** a neo-grotesk set very tight and very large, Swiss in posture, with a contemporary engineering finish that ties it to the Vercel lineage Skiper comes from.

### Hierarchy
- **Display** (700, clamp(4.5rem, 19vw, 19rem), 0.82): the contact closer. The loader counter uses the Hero step, clamp(4.5rem, 22vw, 26rem). The hero name is drawn, not set (see Name block), and fills whatever space the first viewport leaves it. The project reel uses the Reel step, clamp(9rem, min(33vw, 62svh), 40rem), dropping to 34svh on phones held sideways. Exceeds the 6rem floor on purpose: the poster form is native to giant lettering.
- **Headline** (650, clamp(2.5rem, 6.5vw, 6rem), 0.92): section and system titles.
- **Subhead** (650, clamp(2.25rem, 4.6vw, 4.5rem), 0.95): system titles, company names, project names, the Experience heading.
- **Readout** (650, clamp(1.75rem, 3vw, 2.75rem), 1.05): the contact email and the big numbers inside diagrams.
- **Title** (600, clamp(1.375rem, 2.2vw, 1.875rem), 1.1): role names, project rows on mobile.
- **Body** (400, 1.0625rem, 1.5): paragraphs, max 62ch.
- **Label** (500, 0.8125rem): meta columns, nav, buttons. Sentence case, not tracked caps.
- **Data** (Geist Mono 450, 0.8125rem, tabular): dates and figures.

### Named Rules
**The No-Eyebrow Rule.** No tracked uppercase kicker over every section. Meta information sits in grid columns as labels.

## Layout

12 columns, gutter clamp(16px, 2vw, 28px), outer margin clamp(16px, 3vw, 48px), no max-width container: posters run edge to edge. Asymmetric placement: content starts at column 1, 5 or 7, never centred. Sections are separated by clamp(96px, 14vw, 200px) and a full-width 1px rule. Below 768px the grid collapses to 4 columns; display type keeps its viewport scaling; sticky stacking turns into a plain sequence.

## Elevation & Depth

Flat. Depth comes from stacking order only: sticky System panels overlap, and each covered panel scales down by 0.045 per panel still to come (the first of four reaches about 0.865) and dims to 60% black. No box shadows anywhere except a single structural one on the floating project preview (`0 24px 48px -24px rgb(0 0 0 / 0.35)`).

## Shapes

Square by default (0px). The pill radius is reserved for interactive controls: buttons, the status pill, the theme toggle. Circles appear only in diagrams (scan dial, dots) and the theme toggle.

## Components

- **Buttons:** pill, label type. Primary ink, signal lime, ghost with a 1px ink border. Hover rolls the label vertically (text-roll); press scales to 0.97.
- **Focus:** 2px ink outline, 3px offset, everywhere on paper; lime only on black panels; fixed ink on the lime section. Form fields thicken their bottom rule to 2px ink on focus.
- **Text-roll link:** label duplicated below itself in a clipped box; hover slides both up by 100% with a 0.02s per-letter stagger, 0.45s, ease [0.22, 1, 0.36, 1].
- **Status pill (dynamic island):** ink pill with a pulsing lime dot; expands with a layout spring (stiffness 380, damping 30) to show availability and live IST time.
- **Theme toggle:** a split circle; switching runs a View Transition clip-path circle from the button, 0.7s.
- **System panel:** ink panel, sticky, 12-column inner grid: text in columns 1–5, live diagram in 6–12.
- **Name block:** the hero name as one block: SAKSHAM over BHATIA, drawn as vector capitals in `src/lib/letters.ts` with Geist Bold proportions, so a letter can take any height and its strokes keep their thickness. The two lines share a seam that follows the pointer, or a slow wave when left alone. The photo sits at lower left as another letter and keeps the face in frame. Reduced motion shows one still pose.
- **Flight:** scrolling from the hero zooms through the A of BHATIA, whose window is plain lime at rest (no caption in it: too small to read), to "AI THAT WORKS", whose letters rise into place once they are big enough to read, then through the A of THAT, a real window onto the work section behind it. The lime gets a short beat to itself before the heading comes up; never a whole empty screen of scrolling. Tied to scroll, so it runs backwards too; about two screens long. "See the work" plays it in three seconds. Reduced motion skips it. `src/lib/flight.ts`.
- **Project reel:** the three projects marked `featured`, one per screen, on black, lime, then paper. The name travels behind the screenshot (above it on portrait screens). A bar fills as you keep scrolling, then the next project opens through the middle. Tabbing to a hidden project scrolls to it. Reduced motion stacks the three panels.
- **Project row:** the remaining projects, under "Also built": headline-size title, year and stack in data type, 1px rule between rows; on pointer devices a cursor-following preview reveals through clip-path.
- **Tools:** two headline-size marquees running opposite ways, pausing under the pointer; below them one quiet body-size row per group, name in columns 1–3, tools in 4–12.
- **Offer:** "Need it built?", a full lime poster. AI FEATURES, FULL-STACK and STOREFRONTS in the name block's stretching capitals, one line each; the line under the pointer (or, untouched, the one scrolling past the middle) takes the room and the change runs along the seam. Each line's copy sits beside it and is always visible. On phones each word stands up as it arrives, above its copy. Reduced motion: three equal lines. `src/components/Offer.tsx`.
- **Line reveal:** each line masked vertically (overflow-y: clip), translating from 105% to 0 with 0.07s stagger, 0.95s, ease [0.22, 1, 0.36, 1].
- **Block rise:** body blocks fade and rise 24px, 0.8s. No blur.
- **Grid hairlines:** the 12 columns (4 on phones) drawn as 1px rules behind the hero and the Systems header, scaling in from the top with a 0.035s stagger before the type lands.
- **Loader:** black sheet, about 3.6s, once per session. Each word holds ~0.7s at an even pace. A Hero-size 000→100 counter, a lime progress rule and the four kinds of work rolling past; then the sheet splits into 12 columns that lift away left to right (0.5s each, 0.025s stagger) while the hero sets underneath. Click, key or scroll skips it; reduced motion never shows it.
- **Panel index:** each System panel carries `01 / 04` in data type in its meta row.

## Do's and Don'ts

- Do align every block to the grid and leave real empty columns.
- Do make each diagram demonstrate the mechanism, and label synthetic data "illustrative".
- Do keep content visible without JavaScript animation (reduced motion shows the final state).
- Don't use gradients, gradient text, glass, glow, emoji or icon tiles.
- Don't put cards inside cards, or use soft rounded shadow cards.
- Don't show Unberry code, screenshots, internal URLs or client names.
