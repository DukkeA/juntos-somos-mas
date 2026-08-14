---
name: Juntos somos más
description: Calm, trustworthy emergency coordination for Colombia.
colors:
  community-olive: "oklch(0.51 0.075 130.1256)"
  shelter-green: "oklch(0.4429 0.0444 134.5073)"
  warm-paper: "oklch(0.994 0 0)"
  ink: "oklch(0.2 0.015 125)"
  quiet-surface: "oklch(0.9702 0 0)"
  grounded-muted: "oklch(0.46 0.008 130)"
  soft-border: "oklch(0.93 0.0094 286.2156)"
  emergency-red: "oklch(0.4926 0.1864 26.2192)"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "clamp(2.25rem, 6vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.1em"
rounded:
  sm: "0.54rem"
  md: "0.72rem"
  lg: "0.9rem"
  xl: "1.26rem"
spacing:
  compact: "0.75rem"
  control: "1rem"
  section: "3.5rem"
components:
  button-primary:
    backgroundColor: "{colors.community-olive}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.lg}"
    padding: "0.75rem 1.25rem"
  card:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "1.25rem"
  input:
    backgroundColor: "{colors.quiet-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0.625rem 0.75rem"
---

# Design System: Juntos somos más

## Overview

**Creative North Star: "The Calm Field Desk"**

The interface feels like a dependable public-service desk assembled quickly but carefully: calm, legible, direct, and ready for dense information. Warm paper surfaces and grounded olive actions reduce alarm while retaining urgency through hierarchy and clear safety language.

It avoids disaster spectacle and decorative sentimentality. Citizen-provided imagery appears only when it carries case information; structure, typography, status, and location do the rest.

**Key Characteristics:**

- Calm olive identity with high-contrast, green-tinted ink.
- Compact, mobile-first information density.
- Clear actions and plain-language recovery states.
- Restrained motion and modest surface depth.

## Colors

The palette is an olive civic field kit over warm paper, with red reserved for destructive or safety-critical states.

**The Sparse Signal Rule.** Community olive directs action and orientation; it does not flood whole reading surfaces.

## Typography

**Display Font:** Plus Jakarta Sans
**Body Font:** Plus Jakarta Sans
**Label/Mono Font:** IBM Plex Mono

Plus Jakarta Sans keeps headings and body copy familiar and direct. IBM Plex Mono is reserved for short operational labels and sequence markers; headings carry their own hierarchy without decorative eyebrow copy.

**The Stress Reading Rule.** Use short line lengths, explicit labels, and generous body leading; never make a person decode clever copy during an emergency.

## Layout

Content uses a centered maximum width of 80rem with 1rem mobile and 1.5rem tablet gutters. Primary surfaces use asymmetric desktop grids when they improve scanning, then collapse to one column on mobile. Vertical rhythm is compact inside controls and generous between task sections. Filters become a left rail on large screens and remain part of the reading flow on small screens.

## Elevation & Depth

The system is flat by default. Borders and subtle tonal shifts create most separation; small ambient shadows communicate hover, sticky navigation, or an actionable card.

**The Flat-at-Rest Rule.** A card should not look elevated until interaction or hierarchy makes elevation useful.

## Shapes

Controls use gently curved 0.9rem corners. Cards and major containers reach approximately 1.25rem. Pills are reserved for compact status, category, and trust labels. Avoid excessive nested rounded containers.

## Components

### Buttons

Primary buttons use community olive with warm-paper text and a minimum 44px mobile touch target for important actions. Outline and ghost variants keep secondary actions visually quieter. Focus is always visible through a high-contrast ring.

### Cards / Containers

Cards use warm paper, a quiet hairline border or ring, and small ambient shadow. Hover may lift by only 2px. Internal spacing is normally 1.25rem.

### Inputs / Fields

Inputs use a quiet neutral fill, 0.9rem corners, explicit persistent labels, and a strong olive focus ring. Error text sits adjacent to the affected group and never relies on color alone.

### Navigation

The header stays visible while scrolling. Desktop exposes only Explorar, Publicar and account access. Mobile keeps a single menu that reveals those same destinations plus secondary information; the emergency 123 action remains direct at every size. The compact heart-and-hand mark is the only persistent brand ornament.

## Do's and Don'ts

### Do:

- **Do** lead every task page with one clear heading and one explanatory paragraph.
- **Do** use loading, empty, offline, and error states that explain the next action.
- **Do** use real citizen imagery only when it materially helps identify a case.
- **Do** protect exact locations and contact data through explicit UI language.

### Don't:

- **Don't** use generic disaster photos, dramatic gradients, or fear-based copy.
- **Don't** create ornamental dashboards, maps, or charts when a list answers the task.
- **Don't** stack rounded cards inside rounded cards without a functional boundary.
- **Don't** animate essential emergency information or cache it for offline display.
