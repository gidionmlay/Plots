import turfArea from "@turf/area";
import turfKinks from "@turf/kinks";
import type { GeoJsonPolygon } from "@/types/plot";

export type PolygonValidationErrorCode =
  | "MISSING_POLYGON"
  | "INSUFFICIENT_VERTICES"
  | "INVALID_COORDINATES"
  | "RING_NOT_CLOSED"
  | "SELF_INTERSECTING"
  | "ZERO_AREA";

export interface PolygonValidationResult {
  valid: boolean;
  errorCode?: PolygonValidationErrorCode;
  approxAreaSqm: number | null;
  vertexCount: number;
}

/**
 * Ensures the outer coordinate ring is closed (first coordinate equals last coordinate)
 * without altering floating-point coordinate precision.
 */
export function ensureClosedRing(ring: number[][]): number[][] {
  if (ring.length === 0) return [];
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first[0] === last[0] && first[1] === last[1]) {
    return ring.map((coord) => [coord[0], coord[1]]);
  }
  return [...ring.map((coord) => [coord[0], coord[1]]), [first[0], first[1]]];
}

/**
 * Validates a GeoJSON Polygon (WGS 84 [longitude, latitude] coordinate order)
 * for minimum vertices, coordinate bounds, ring closure, self-intersection, and area.
 */
export function validatePolygon(
  polygon: GeoJsonPolygon | null,
): PolygonValidationResult {
  if (
    !polygon ||
    polygon.type !== "Polygon" ||
    !Array.isArray(polygon.coordinates) ||
    polygon.coordinates.length === 0
  ) {
    return {
      valid: false,
      errorCode: "MISSING_POLYGON",
      approxAreaSqm: null,
      vertexCount: 0,
    };
  }

  const ring = polygon.coordinates[0];
  if (!Array.isArray(ring) || ring.length < 4) {
    return {
      valid: false,
      errorCode: "INSUFFICIENT_VERTICES",
      approxAreaSqm: null,
      vertexCount: Array.isArray(ring) ? Math.max(0, ring.length - 1) : 0,
    };
  }

  for (const coord of ring) {
    if (
      !Array.isArray(coord) ||
      coord.length < 2 ||
      !Number.isFinite(coord[0]) ||
      !Number.isFinite(coord[1]) ||
      coord[0] < -180 ||
      coord[0] > 180 ||
      coord[1] < -90 ||
      coord[1] > 90
    ) {
      return {
        valid: false,
        errorCode: "INVALID_COORDINATES",
        approxAreaSqm: null,
        vertexCount: ring.length - 1,
      };
    }
  }

  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    return {
      valid: false,
      errorCode: "RING_NOT_CLOSED",
      approxAreaSqm: null,
      vertexCount: ring.length,
    };
  }

  // Count distinct vertices excluding closing coordinate
  const uniqueKeys = new Set(
    ring.slice(0, -1).map((coord) => `${coord[0]},${coord[1]}`),
  );
  if (uniqueKeys.size < 3) {
    return {
      valid: false,
      errorCode: "INSUFFICIENT_VERTICES",
      approxAreaSqm: null,
      vertexCount: uniqueKeys.size,
    };
  }

  const feature = {
    type: "Feature" as const,
    properties: {},
    geometry: polygon,
  };

  const intersections = turfKinks(feature);
  if (intersections.features.length > 0) {
    return {
      valid: false,
      errorCode: "SELF_INTERSECTING",
      approxAreaSqm: null,
      vertexCount: ring.length - 1,
    };
  }

  const area = computeApproximateAreaSqm(polygon);
  if (area === null || area <= 0) {
    return {
      valid: false,
      errorCode: "ZERO_AREA",
      approxAreaSqm: null,
      vertexCount: ring.length - 1,
    };
  }

  return {
    valid: true,
    approxAreaSqm: area,
    vertexCount: ring.length - 1,
  };
}

/**
 * Computes approximate geodesic area in square metres using Turf.js.
 * Always treat this value as an estimate, not a cadastral survey measurement.
 */
export function computeApproximateAreaSqm(
  polygon: GeoJsonPolygon | null,
): number | null {
  if (!polygon || polygon.type !== "Polygon" || !polygon.coordinates[0]?.length) {
    return null;
  }
  try {
    const sqm = turfArea({
      type: "Feature",
      properties: {},
      geometry: polygon,
    });
    return Number.isFinite(sqm) && sqm > 0 ? Math.round(sqm * 10) / 10 : null;
  } catch {
    return null;
  }
}

/**
 * Parses lines of "longitude, latitude" pairs into a closed GeoJSON Polygon
 * for accessible keyboard-based boundary entry or review.
 */
export function parseCoordinateLinesToPolygon(
  input: string,
): GeoJsonPolygon | null {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 3) {
    return null;
  }

  const coords: number[][] = [];
  for (const line of lines) {
    const parts = line.split(/[,\s]+/).filter(Boolean);
    if (parts.length < 2) return null;
    const lng = Number(parts[0]);
    const lat = Number(parts[1]);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
    coords.push([lng, lat]);
  }

  return {
    type: "Polygon",
    coordinates: [ensureClosedRing(coords)],
  };
}

export function formatPolygonToCoordinateLines(
  polygon: GeoJsonPolygon | null,
): string {
  if (!polygon || !polygon.coordinates[0]?.length) return "";
  const ring = polygon.coordinates[0];
  const openVertices =
    ring.length > 1 &&
    ring[0][0] === ring[ring.length - 1][0] &&
    ring[0][1] === ring[ring.length - 1][1]
      ? ring.slice(0, -1)
      : ring;
  return openVertices.map(([lng, lat]) => `${lng}, ${lat}`).join("\n");
}

