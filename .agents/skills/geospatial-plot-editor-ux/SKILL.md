---
name: geospatial-plot-editor-ux
description: Design, implement, or review the broker plot boundary editor and buyer map experience, including MapLibre-style map controls, polygon drawing/editing, area estimates, geometry persistence, and boundary trust labels.
---

# Geospatial plot editor UX and implementation

## Product truth
The map editor is a core product differentiator. The brief proposes MapLibre GL JS, Terra Draw, Turf.js, GeoJSON, and PostGIS, but inspect the repository before assuming these are installed or selected.

## User workflow
1. Search for or navigate to the plot location.
2. Switch between standard and satellite layers when available.
3. Zoom/pan to the plot.
4. Enter drawing mode and place polygon vertices.
5. Close the polygon.
6. Review and edit vertices.
7. Undo/redo or clear the geometry.
8. Show an approximate area with units and clear methodology/limitations.
9. Review boundary source/status.
10. Save and reopen the geometry.

## UX requirements
- Give the map sufficient screen space.
- Keep search, layer controls, drawing tools, undo/redo, measurement, and save action discoverable.
- Clearly show active drawing/editing mode and selected geometry.
- Provide concise instructions and a recoverable cancel/undo path.
- Prevent accidental loss of unsaved geometry; warn before destructive reset.
- Support touch interactions on mobile and avoid controls obscuring the plot.
- Provide a textual location summary and accessible controls where practical.
- Handle geolocation denied, map tile failure, no search result, invalid polygon, self-intersection, incomplete geometry, save failure, and offline/slow network states.
- Distinguish square metres from acres/hectares where appropriate and make unit conversion explicit.
- Do not display a precise area as authoritative when it is only an estimate.

## Boundary source and verification labels
Use explicit categories:
- Broker-drawn boundary — indicative.
- Survey-supported boundary — document supplied, pending appropriate review.
- Authoritatively verified boundary — confirmed through an appropriate authoritative process.

Never style a broker-drawn polygon or badge in a way that implies official cadastral verification. Do not imply that the platform certifies ownership or legal title.

## Technical integrity
- Preserve geometry as GeoJSON-compatible data where appropriate and follow backend/PostGIS contracts.
- Verify coordinate reference system and coordinate order.
- Validate geometry before persistence and handle invalid shapes clearly.
- Avoid lossy coordinate rounding.
- Do not invent map provider credentials, satellite imagery availability, coordinates, or boundary data.
- Respect provider attribution and licensing requirements.
- Keep geometry editing logic separate from unrelated form state where practical.

## Acceptance tests
- Create, close, edit, undo/redo, clear, save, and reload a polygon.
- Invalid/incomplete geometry produces useful feedback.
- Approximate area is labelled correctly.
- Boundary source and verification state remain visible.
- Map failure does not silently discard plot form data.
- Mobile drawing controls remain usable.

