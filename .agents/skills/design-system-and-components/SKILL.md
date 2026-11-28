---
name: design-system-and-components
description: Build, extend, or audit the codebase design system for the Tanzania land marketplace. Use when defining tokens, shared UI primitives, component variants, form patterns, tables, status badges, dialogs, navigation, or themes.
---

# Design system and component engineering

## Discovery
1. Inspect the current styling setup, tokens, component library, package dependencies, and usage patterns.
2. Inventory reusable components and identify actual inconsistencies.
3. Reuse sound components. Avoid duplicate primitives and unnecessary dependencies.

## Token architecture
Define semantic tokens for:
- Color: background, surface, surface-muted, text-primary, text-secondary, border, brand-primary, brand-accent, focus, success, warning, danger, info.
- Typography: family, size, weight, line height, letter spacing.
- Spacing: a consistent base scale.
- Radius: small, medium, large, pill.
- Elevation: restrained levels only where they aid hierarchy.
- Layout: content widths, breakpoints, grid and sidebar dimensions.

Map the existing brand palette to semantic roles carefully. Verify contrast; do not infer that all palette colors are suitable for text or controls.

## Component inventory
Prioritize:
- Buttons and icon buttons.
- Text inputs, textarea, select, combobox, checkbox, radio, switch.
- Form field wrapper, helper text, validation message.
- Cards and property cards.
- Status badge and verification/source label.
- Tabs, breadcrumbs, sidebar, top navigation.
- Data table, pagination, filter bar, sort controls.
- Dialog, drawer, popover, toast/alert.
- Empty state, loading skeleton, error state.
- Image/media uploader and gallery.
- Map toolbar, map layer switch, drawing controls, boundary legend.
- Lead pipeline/status control and site-visit summary.

## Component contract
For each shared component define:
- Purpose and when to use it.
- Variants and sizes.
- States: default, hover, focus-visible, active, disabled, loading, invalid where applicable.
- Accessibility requirements.
- Responsive behavior.
- Data and event contract.
- Examples of correct and incorrect usage.

## Implementation rules
- Use the project's existing component framework and conventions.
- Keep components composable and typed.
- Prefer semantic HTML and accessible primitives.
- Do not create a variant for every minor one-off styling difference.
- Keep domain logic separate from generic UI primitives.
- Use CSS variables/design tokens instead of hard-coded repeated values.
- Do not restyle the entire application in one risky change; migrate in coherent slices.

## Validation
Check visual consistency across at least one broker screen, one marketplace screen, and one admin screen when those environments exist. Run lint/typecheck/tests/build commands that the repository supports.

