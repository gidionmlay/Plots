---
name: ui-accessibility-and-design-qa
description: Review and validate implemented product UI for usability, accessibility, responsive behavior, visual consistency, and trustworthy property/boundary communication. Use before marking a screen or feature complete.
---

# UI accessibility and design QA

## Review dimensions
1. Task clarity: can the intended user understand what to do next?
2. Hierarchy: are title, context, data, primary action, and secondary actions ordered clearly?
3. Consistency: do tokens, typography, spacing, components, and statuses match the design system?
4. Responsiveness: does the layout work at narrow mobile, tablet, and desktop widths?
5. Accessibility: semantic structure, labels, keyboard access, visible focus, contrast, touch target size, and non-color status cues.
6. States: loading, empty, error, success, disabled, validation, permission denied, and offline where relevant.
7. Trust: no unsupported claims about ownership, title, survey accuracy, broker verification, or listing availability.
8. Content: clear Tanzanian context, readable TZS pricing, location hierarchy, and localization readiness.
9. Performance: avoid unnecessary heavy assets, layout shifts, and excessive client-side work.
10. Functionality: all visible controls behave as labelled.

## Practical review
- Inspect rendered pages, not just source code.
- Test keyboard navigation and form submission.
- Check contrast for text and controls.
- Check long names, long locations, large prices, missing images, and empty data.
- Check mobile navigation, filters, tables, dialogs, and map controls.
- Run repository-supported lint, typecheck, tests, and build.
- Record defects by severity with reproduction steps and suggested fixes.

## Output
Provide a concise QA report with:
- Pass/fail by review dimension.
- Defects and severity.
- Exact affected screen/component.
- Fixes applied.
- Checks actually run and their results.
- Remaining limitations.

