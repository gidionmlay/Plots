---
name: visual-direction-and-brand-system
description: Establish or evolve the visual direction and brand-aligned UI foundations for the Tanzania land marketplace, including color, typography, spacing, layout, iconography, and visual references. Use before high-fidelity UI work or when the current interface lacks consistency.
---

# Visual direction and brand system

## 1. Audit first
Inspect existing CSS variables, Tailwind configuration, fonts, component styles, logos/assets, and representative pages. Preserve sound existing decisions. Do not overwrite a working system without identifying the gap.

## 2. Respect the selected brand direction
The selected palette anchors are:
- Warm cream `#FEF4D5`
- Pale yellow `#F1E49A`
- Golden sand `#E6D17B`
- Deep brown `#2C1810`

Treat these as brand colors, not the complete UI palette. Build semantic roles for page background, elevated surface, primary/secondary text, muted text, border, primary action, focus, success, warning, error, and information. Test text/background contrast. Avoid using pale yellow or golden sand as small text colors unless contrast passes.

## 3. Choose typography intentionally
- Inspect existing font loading and licensing constraints.
- Compare a small number of suitable, legible sans-serif families.
- Define semantic text styles: display, page title, section title, body, label, helper, caption, numeric/data.
- Specify weight, size, line-height, and responsive behavior.
- Prefer legibility for long property descriptions, tables, prices, and form labels.
- Do not claim a font has been selected until it is actually configured.

## 4. Define layout foundations
Set container widths, grid behavior, spacing scale, responsive breakpoints, border widths, radius scale, elevation rules, and icon sizing. Use consistent spacing tokens rather than one-off values.

## 5. Define visual language by environment
- Broker workspace: operational clarity, dense but readable information, strong status hierarchy, efficient forms and tables.
- Marketplace: property imagery, clear price/location/size, easy filters, strong contact action, readable map/list transition.
- Admin: review queues, clear decision states, traceability, and restrained visual emphasis.
- Map editor: map-first canvas, controls that do not obscure the geography, clear selected/drawing states, explicit boundary-source labels.

## 6. Document decisions
Create or update a design-system document in the repository, and implement tokens in the existing styling architecture. Include rationale, examples, and contrast notes. Do not invent a final brand mark or product name.

## Deliverables
- Visual direction rationale.
- Semantic color tokens and palette mapping.
- Typography scale and chosen font rationale.
- Spacing/layout/radius/elevation tokens.
- Iconography and imagery guidance.
- Component principles.
- Responsive rules.

