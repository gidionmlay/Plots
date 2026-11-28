# Ardhi Market — Design System Specification

> **Status:** Phase 0 Foundation — Source of truth for visual tokens, typography, spacing, layout, accessibility, and component principles.  
> **Brand Identity:** Ardhi Market (Prototype)

---

## 1. Brand Direction

Ardhi Market is designed for land brokers, buyers, and administrators in Tanzania. The visual language communicates:

- **Trust & transparency:** Clear hierarchy, honest labels, explicit boundary-source disclosures.
- **Operational efficiency:** Compact, scannable tables and guided forms built for both desktop offices and mobile field use.
- **Grounded local warmth:** Warm parchment and earth tones paired with crisp neutral surfaces rather than generic SaaS neon or glassmorphism.

---

## 2. Approved Brand Palette & Semantic Color Tokens

### Brand Anchors (Approved)

| Name | Hex | Approved Usage |
|---|---|---|
| Warm Cream | `#FEF4D5` | Warm highlight panels, onboarding callouts, active navigation tint |
| Pale Yellow | `#F1E49A` | Subtle hover/selection tint (paired only with Deep Brown text) |
| Golden Sand | `#E6D17B` | Brand accent tags and selected highlights (paired only with Deep Brown text) |
| Deep Brown | `#2C1810` | Primary text, headings, primary action buttons |

### Semantic Tokens (`frontend/src/app/globals.css`)

```css
:root {
  /* Surfaces */
  --bg-canvas: #FAF7F0;
  --bg-surface: #FFFFFF;
  --bg-surface-warm: #FEF4D5;
  --bg-surface-muted: #F3EDE2;

  /* Text */
  --text-primary: #2C1810;
  --text-secondary: #5C4A3E;
  --text-muted: #6E5B4E;

  /* Borders */
  --border-subtle: #E5DAC7;
  --border-strong: #8F7E68;

  /* Brand Actions */
  --brand-primary: #2C1810;
  --brand-primary-hover: #43261A;
  --brand-primary-foreground: #FFFFFF;
  --brand-accent: #E6D17B;
  --brand-accent-soft: #F1E49A;

  /* Focus */
  --focus-ring: #9A5B13;

  /* Semantic Statuses */
  --status-success-bg: #EAF7EE;
  --status-success-fg: #14532D;
  --status-success-border: #86EFAC;

  --status-warning-bg: #FEF3C7;
  --status-warning-fg: #7C2D12;
  --status-warning-border: #F59E0B;

  --status-danger-bg: #FEE2E2;
  --status-danger-fg: #991B1B;
  --status-danger-border: #FCA5A5;

  --status-info-bg: #EFF6FF;
  --status-info-fg: #1E3A8A;
  --status-info-border: #93C5FD;

  --status-neutral-bg: #F3EFEA;
  --status-neutral-fg: #3F342E;
  --status-neutral-border: #D6CCC2;
}
```

### Verified Contrast Rules (WCAG 2.2 AA)

| Foreground | Background | Approximate Ratio | Status |
|---|---|---:|---|
| `#2C1810` (`--text-primary`) | `#FFFFFF` (`--bg-surface`) | 16.1:1 | AAA |
| `#2C1810` (`--text-primary`) | `#FAF7F0` (`--bg-canvas`) | 15.2:1 | AAA |
| `#2C1810` (`--text-primary`) | `#FEF4D5` (`--bg-surface-warm`) | 14.6:1 | AAA |
| `#2C1810` (`--text-primary`) | `#E6D17B` (`--brand-accent`) | 10.8:1 | AAA |
| `#FFFFFF` (`--brand-primary-foreground`) | `#2C1810` (`--brand-primary`) | 16.1:1 | AAA |
| `#5C4A3E` (`--text-secondary`) | `#FFFFFF` (`--bg-surface`) | 8.4:1 | AAA |
| `#6E5B4E` (`--text-muted`) | `#FEF4D5` (`--bg-surface-warm`) | 5.8:1 | AA+ |
| `#8F7E68` (`--border-strong`) | `#FFFFFF` (`--bg-surface`) | 3.7:1 | AA (non-text ≥ 3:1) |

- **Never** use `#F1E49A` (Pale Yellow) or `#E6D17B` (Golden Sand) for small text on light backgrounds.
- **Never** rely on color alone to communicate listing status or boundary verification; always combine color with clear text and an icon.

---

## 3. Typography

- **Headings:** `Plus Jakarta Sans` (`--font-heading`)
- **Body, forms, labels, tables:** `Inter` (`--font-body`)

| Role | Size | Weight | Line Height |
|---|---:|---:|---:|
| Display | 28–36px | 700 | 1.2 |
| Page Title | 22–28px | 700 | 1.25 |
| Section Title | 18–20px | 600 | 1.3 |
| Body | 15–16px | 400 | 1.55 |
| Form Label | 14px | 500 | 1.4 |
| Helper / Caption | 12–13px | 400 | 1.45 |

### Numeric Formatting
- Apply `font-variant-numeric: tabular-nums` to all **TZS currency values**, **approximate area measurements (`m²`, `acres`, `hectares`)**, **coordinates**, and **table figures**.

---

## 4. Spacing, Radii & Elevation

- **Base spacing scale (4px increments):** `4, 8, 12, 16, 20, 24, 32, 48, 64` px.
- **Border radii:**
  - Buttons & inputs: `6px` (`--radius-sm`)
  - Cards & dialogs: `10px` (`--radius-md`)
  - Status pills & tags: `9999px` (`--radius-pill`)
- **Elevation:** Flat bordered surfaces (`1px solid var(--border-subtle)`) by default. Reserve subtle shadow (`0 2px 8px rgba(44, 24, 16, 0.08)`) strictly for floating map toolbars, popovers, and modal dialogs. Avoid arbitrary gradients and glassmorphism.

---

## 5. Responsive Breakpoints & Touch Targets

| Breakpoint | Width | Primary Targets |
|---|---|---|
| Mobile | `< 640px` | Field brokers on Android/iPhone, mobile buyers |
| Tablet | `640px – 1024px` | Tablets, split-screen field review |
| Desktop | `≥ 1024px` | Office brokers, admin moderation queues (max container `1280px`; map workspace full-bleed) |

- Interactive touch targets must be at least **44 × 44px** where practical.
- Layout containers must accommodate longer Swahili translations without clipping or overlapping controls.

---

## 6. Accessibility & Geospatial Trust Principles

1. **Keyboard & Focus:** Every interactive element must be reachable via keyboard and display a visible `2px` `--focus-ring` with `2px` offset (`focus-visible`).
2. **Semantic HTML:** Use native `<button>`, `<a>`, `<label>`, `<fieldset>`, and ARIA live regions for async status updates.
3. **Boundary Trust Visual Hierarchy (Phase 2+):**
   - **Broker-drawn (Indicative):** Dashed amber-ochre polygon + warning/info badge. Never solid green.
   - **Survey-supported (Pending review):** Solid slate-blue polygon + info badge.
   - **Authoritatively verified:** Solid forest-green polygon + verified badge (rendered only when backed by authoritative status).
4. **Component Principles:** Keep generic UI primitives (`src/components/ui/`) decoupled from domain logic (`src/features/`). Every visible control must function or be explicitly disabled with an explanation.

---

## 7. Implemented Component Library (Phase 1)

### Core UI Primitives (`frontend/src/components/ui/`)
- **`Button`** (`button.tsx`): `primary`, `secondary`, `ghost`, `danger` variants; `default` (44px min-height), `sm`, `lg`, `icon` sizes; `isLoading` spinner + `aria-busy`.
- **`Input` / `Textarea` / `Select`** (`input.tsx`, `textarea.tsx`, `select.tsx`): 44px touch target height, `--border-strong` (≥ 3:1 non-text contrast), `aria-invalid` error styling.
- **`FormField`** (`form-field.tsx`): Links `<label>`, required indicator, helper text, and inline `role="alert"` validation messages.
- **`Card`** (`card.tsx`): Flat bordered surface (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`).
- **`Badge`** (`badge.tsx`): `neutral`, `brand`, `success`, `warning`, `danger`, `info` semantic pills.
- **`Alert`** (`alert.tsx`): `info`, `success`, `warning`, `danger` banners with icons, `role="status"` / `role="alert"`, and optional dismissal.
- **`Dialog`** (`dialog.tsx`): Modal dialog with `role="dialog"`, `aria-modal="true"`, Escape & backdrop dismissal, and focus restoration.
- **`Tabs`** (`tabs.tsx`): WAI-ARIA tablist with `ArrowLeft`, `ArrowRight`, `Home`, and `End` keyboard navigation.
- **`EmptyState`** (`empty-state.tsx`) & **`Skeleton`** (`skeleton.tsx`): Consistent empty and loading states.

### Domain & Trust Shared Components (`frontend/src/components/shared/`)
- **`ListingStatusBadge`** (`listing-status-badge.tsx`): All 8 plot statuses (`draft`, `submitted`, `under_review`, `published`, `reserved`, `sold`, `withdrawn`, `rejected`) with icon + EN/SW label + semantic tone.
- **`BoundaryTrustBadge`** (`boundary-trust-badge.tsx`): 3-tier boundary trust labels (`broker_drawn` indicative amber warning, `survey_supported` pending-review blue info, `authoritatively_verified` green shield).
- **`PriceDisplay`** (`price-display.tsx`): Locale-aware TZS formatting with `tabular-nums`, price/m², and negotiable/installment badges.
- **`AreaDisplay`** (`area-display.tsx`): `m²` with explicit `Approx.` / `Takriban` prefix by default and `acres` / `hectares` conversion.
- **`LocaleSwitcher`** (`locale-switcher.tsx`): Preserves current sub-route when switching between `/en` and `/sw`.
- **`AppShell`** (`app-shell.tsx`): Skip-to-content link, desktop sidebar (`≥ 1024px`), and mobile slide-over drawer with Escape dismissal.

### Interactive Verification Route
- Available at `/en/design-system` and `/sw/design-system` (using sample demonstration data via `createPlotRepository()`).

