/**
 * Language-neutral domain types for Ardhi Market plots and geospatial trust metadata.
 * Internal keys and enums must remain language-neutral; localize in the presentation layer only.
 */

export type PlotListingStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "published"
  | "reserved"
  | "sold"
  | "withdrawn"
  | "rejected";

export type BoundarySource =
  | "broker_drawn"
  | "survey_supported"
  | "authoritatively_verified";

export type LandUseCategory =
  | "residential"
  | "commercial"
  | "agricultural"
  | "mixed_use"
  | "industrial";

export type PaymentTerms =
  | "cash_only"
  | "installments_available"
  | "negotiable_terms";

export type SurveyStatus =
  | "unsurveyed"
  | "survey_in_progress"
  | "surveyed_with_plan";

export type OwnershipCategory =
  | "title_deed"
  | "offer_letter"
  | "customary_ccro"
  | "sale_agreement"
  | "other";

export interface GeoJsonPolygon {
  type: "Polygon";
  /** WGS 84 [longitude, latitude] coordinate rings (RFC 7946). */
  coordinates: number[][][];
}

export interface PlotPhotoRef {
  id: string;
  name: string;
  previewUrl: string;
  isCover: boolean;
}

export interface PlotDocumentRef {
  id: string;
  name: string;
  category: "survey_plan" | "ownership_evidence" | "other";
  reviewStatus: "pending_review";
}

export interface PlotSummary {
  id: string;
  title: string;
  region: string;
  district: string;
  ward: string;
  askingPriceTzs: number;
  approxAreaSqm: number | null;
  status: PlotListingStatus;
  boundarySource: BoundarySource;
  /** Explicitly flags demonstration records so UI never presents them as live listings. */
  isDemoData: boolean;
}

export interface PlotRecord extends PlotSummary {
  description: string;
  street: string;
  landmarks: string;
  landUse: LandUseCategory;
  boundary: GeoJsonPolygon | null;
  widthMeters: number | null;
  lengthMeters: number | null;
  roadAccess: string;
  waterAvailable: boolean;
  electricityAvailable: boolean;
  terrain: string;
  negotiable: boolean;
  paymentTerms: PaymentTerms;
  surveyStatus: SurveyStatus;
  ownershipCategory: OwnershipCategory;
  supportingDocuments: PlotDocumentRef[];
  photos: PlotPhotoRef[];
  updatedAt: string;
}

export type PlotRecordInput = Omit<PlotRecord, "id" | "updatedAt"> & {
  id?: string;
};

export interface ApiHealthStatus {
  status: "ok";
  service: string;
}
