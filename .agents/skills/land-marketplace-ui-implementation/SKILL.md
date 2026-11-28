---
name: land-marketplace-ui-implementation
description: Design and implement production-minded responsive UI in the existing codebase for broker workspace, public land marketplace, and admin dashboard. Use for building or improving actual screens and frontend flows.
---

# Land marketplace UI implementation

## Start with repository evidence
- Inspect framework, routing, styling, component patterns, API types, state management, tests, and current screen behavior.
- Identify whether the requested screen already exists and what can be reused.
- Do not assume the proposed stack in the project brief is already installed.
- Do not change backend/API contracts or add packages without a clear requirement.

## Design before coding
For each task, write down:
1. User role and primary task.
2. Main content hierarchy.
3. Primary and secondary actions.
4. Required data and loading behavior.
5. Empty, error, validation, permission, and success states.
6. Mobile behavior.
7. Acceptance criteria.

## Environment-specific guidance
### Broker workspace
Optimize for frequent operational tasks. Use clear navigation, compact but readable tables, actionable summaries, visible plot statuses, guided plot forms, and quick access to enquiries and visits. Do not fill dashboards with decorative or fabricated metrics.

### Public marketplace
Prioritize location, price, plot size, land use, imagery, availability, and broker contact. Make filters understandable and easy to clear. Support list/map discovery without hiding essential information on mobile. Clearly disclose whether plot boundaries are indicative or supported by documents.

### Admin dashboard
Prioritize review queues, status, evidence, history, and clear approve/reject/report actions. Confirmation should be required for consequential actions. Do not display a verified state unless the backend provides that state.

## Implementation
- Use existing tokens and shared components.
- Keep components focused and typed.
- Make every visible control functional or clearly unavailable.
- Implement accessible labels, focus states, keyboard interactions, and touch-friendly controls.
- Preserve entered form data on recoverable errors.
- Use realistic sample content only when clearly marked as demo data.
- Avoid generic SaaS dashboard clichés, unnecessary shadows, gradients, glass effects, and decorative charts.
- Support localization-ready copy and formatting. Use TZS formatting for Tanzanian shilling values and do not hard-code English-only assumptions into data models.
- Do not fabricate property listings, maps, legal status, survey status, or broker verification.

## Completion
Run relevant tests, lint, typecheck, and build commands where available. Inspect the actual rendered result at desktop and mobile sizes. Report changed files, checks run, and known limitations.

