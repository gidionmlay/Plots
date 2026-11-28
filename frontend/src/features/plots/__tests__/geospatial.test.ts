import { describe, expect, it } from "vitest";
import {
  computeApproximateAreaSqm,
  formatPolygonToCoordinateLines,
  parseCoordinateLinesToPolygon,
  validatePolygon,
} from "@/features/plots/geospatial";
import type { GeoJsonPolygon } from "@/types/plot";

describe("Geospatial Polygon Validation & Area Estimation", () => {
  const validKibadaPlot: GeoJsonPolygon = {
    type: "Polygon",
    coordinates: [
      [
        [39.322123456, -6.885212345],
        [39.322456789, -6.885212345],
        [39.322456789, -6.885421234],
        [39.322123456, -6.885421234],
        [39.322123456, -6.885212345],
      ],
    ],
  };

  it("validates a clean closed polygon and computes realistic approximate area", () => {
    const result = validatePolygon(validKibadaPlot);
    expect(result.valid).toBe(true);
    expect(result.vertexCount).toBe(4);
    expect(result.approxAreaSqm).not.toBeNull();
    // ~36.8m x ~23.2m ≈ 850 m²
    expect(result.approxAreaSqm!).toBeGreaterThan(750);
    expect(result.approxAreaSqm!).toBeLessThan(950);
  });

  it("rejects self-intersecting bowtie polygons", () => {
    const bowtie: GeoJsonPolygon = {
      type: "Polygon",
      coordinates: [
        [
          [39.3221, -6.8852],
          [39.3225, -6.8855],
          [39.3225, -6.8852],
          [39.3221, -6.8855],
          [39.3221, -6.8852],
        ],
      ],
    };

    const result = validatePolygon(bowtie);
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe("SELF_INTERSECTING");
  });

  it("rejects polygons with fewer than 3 distinct vertices", () => {
    const twoPoints: GeoJsonPolygon = {
      type: "Polygon",
      coordinates: [
        [
          [39.3221, -6.8852],
          [39.3225, -6.8852],
          [39.3221, -6.8852],
        ],
      ],
    };

    const result = validatePolygon(twoPoints);
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe("INSUFFICIENT_VERTICES");
  });

  it("rejects out-of-range WGS 84 coordinates", () => {
    const invalidBounds: GeoJsonPolygon = {
      type: "Polygon",
      coordinates: [
        [
          [210, -6.8852],
          [39.3225, -6.8852],
          [39.3225, -6.8855],
          [210, -6.8852],
        ],
      ],
    };

    const result = validatePolygon(invalidBounds);
    expect(result.valid).toBe(false);
    expect(result.errorCode).toBe("INVALID_COORDINATES");
  });

  it("round-trips manual coordinate lines without losing floating-point precision", () => {
    const text = formatPolygonToCoordinateLines(validKibadaPlot);
    const reparsed = parseCoordinateLinesToPolygon(text);
    expect(reparsed).toEqual(validKibadaPlot);
    expect(computeApproximateAreaSqm(reparsed)).toBe(
      computeApproximateAreaSqm(validKibadaPlot),
    );
  });
});

