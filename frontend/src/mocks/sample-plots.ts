import type { PlotRecord } from "@/types/plot";

/**
 * SAMPLE DEMONSTRATION DATA ONLY.
 * These records are illustrative placeholders for prototype development and
 * are explicitly flagged with `isDemoData: true`. They do not represent real
 * land listings, ownership records, or surveyed boundaries.
 */
export const SAMPLE_DEMO_PLOTS: readonly PlotRecord[] = [
  {
    id: "demo-plot-001",
    title: "Residential Corner Plot — Kibada (Sample)",
    description:
      "Flat residential corner plot accessible via a graded feeder road, approximately 600 metres from the main Kibada road. Suitable for a family home.",
    region: "Dar es Salaam",
    district: "Kigamboni",
    ward: "Kibada",
    street: "Kibada Mtaa wa Kati",
    landmarks: "600m from Kibada Secondary School",
    landUse: "residential",
    boundary: {
      type: "Polygon",
      coordinates: [
        [
          [39.3221, -6.8852],
          [39.32245, -6.8852],
          [39.32245, -6.88542],
          [39.3221, -6.88542],
          [39.3221, -6.8852],
        ],
      ],
    },
    approxAreaSqm: 938,
    widthMeters: 24,
    lengthMeters: 39,
    roadAccess: "Graded feeder road (all-weather)",
    waterAvailable: true,
    electricityAvailable: true,
    terrain: "Flat",
    askingPriceTzs: 28_000_000,
    negotiable: true,
    paymentTerms: "installments_available",
    surveyStatus: "unsurveyed",
    ownershipCategory: "sale_agreement",
    supportingDocuments: [],
    photos: [],
    status: "draft",
    boundarySource: "broker_drawn",
    updatedAt: "2026-11-28T10:00:00.000Z",
    isDemoData: true,
  },
  {
    id: "demo-plot-002",
    title: "Mixed-Use Road-Facing Plot — Njedengwa (Sample)",
    description:
      "Well-positioned mixed-use plot facing an arterial access corridor in Njedengwa. Survey plan uploaded for administrative review.",
    region: "Dodoma",
    district: "Dodoma Urban",
    ward: "Njedengwa",
    street: "Njedengwa Mashariki",
    landmarks: "Near Njedengwa Investment Area",
    landUse: "mixed_use",
    boundary: {
      type: "Polygon",
      coordinates: [
        [
          [35.7862, -6.1621],
          [35.7866, -6.1621],
          [35.7866, -6.16238],
          [35.7862, -6.16238],
          [35.7862, -6.1621],
        ],
      ],
    },
    approxAreaSqm: 1_368,
    widthMeters: 31,
    lengthMeters: 44,
    roadAccess: "Tarmac access road",
    waterAvailable: true,
    electricityAvailable: true,
    terrain: "Gentle slope",
    askingPriceTzs: 42_500_000,
    negotiable: false,
    paymentTerms: "cash_only",
    surveyStatus: "surveyed_with_plan",
    ownershipCategory: "title_deed",
    supportingDocuments: [
      {
        id: "demo-doc-001",
        name: "njedengwa-survey-plan-sample.pdf",
        category: "survey_plan",
        reviewStatus: "pending_review",
      },
    ],
    photos: [],
    status: "under_review",
    boundarySource: "survey_supported",
    updatedAt: "2026-11-28T11:30:00.000Z",
    isDemoData: true,
  },
] as const;
