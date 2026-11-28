"use client";

import * as React from "react";
import * as maplibregl from "maplibre-gl";
import type { StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  TerraDraw,
  TerraDrawPolygonMode,
  TerraDrawSelectMode,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import turfBbox from "@turf/bbox";
import {
  Crosshair,
  Keyboard,
  Layers,
  MousePointerClick,
  Pentagon,
  Redo2,
  Trash2,
  Undo2,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AreaDisplay } from "@/components/shared/area-display";
import { BoundaryTrustBadge } from "@/components/shared/boundary-trust-badge";
import {
  formatPolygonToCoordinateLines,
  parseCoordinateLinesToPolygon,
  validatePolygon,
} from "@/features/plots/geospatial";
import { TANZANIA_REGIONS } from "@/features/plots/tanzania-locations";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import type { BoundarySource, GeoJsonPolygon } from "@/types/plot";

type BaseLayer = "standard" | "satellite";
type EditorMode = "polygon" | "select";

const RASTER_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
    satellite: {
      type: "raster",
      tiles: [
        process.env.NEXT_PUBLIC_SATELLITE_TILE_URL ||
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      attribution: "Imagery © Esri & contributors",
    },
  },
  layers: [
    {
      id: "osm-layer",
      type: "raster",
      source: "osm",
      layout: { visibility: "visible" },
    },
    {
      id: "satellite-layer",
      type: "raster",
      source: "satellite",
      layout: { visibility: "none" },
    },
  ],
};

export interface PlotBoundaryEditorProps {
  locale: Locale;
  initialCenter: [number, number];
  locationSummary: string;
  value: GeoJsonPolygon | null;
  boundarySource: BoundarySource;
  onChange: (polygon: GeoJsonPolygon | null, approxAreaSqm: number | null) => void;
}

export function PlotBoundaryEditor({
  locale,
  initialCenter,
  locationSummary,
  value,
  boundarySource,
  onChange,
}: PlotBoundaryEditorProps) {
  const dict = getDictionary(locale);
  const mapContainerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<maplibregl.Map | null>(null);
  const drawRef = React.useRef<TerraDraw | null>(null);
  const syncingFromExternalRef = React.useRef(false);

  const [baseLayer, setBaseLayer] = React.useState<BaseLayer>("standard");
  const [editorMode, setEditorMode] = React.useState<EditorMode>("polygon");
  const [mapError, setMapError] = React.useState<string | null>(null);
  const [geoNotice, setGeoNotice] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [clearDialogOpen, setClearDialogOpen] = React.useState(false);
  const [manualOpen, setManualOpen] = React.useState(false);
  const [manualText, setManualText] = React.useState(() =>
    formatPolygonToCoordinateLines(value),
  );
  const [manualError, setManualError] = React.useState<string | null>(null);

  // Undo/Redo history stack for polygon edits
  const [history, setHistory] = React.useState<Array<GeoJsonPolygon | null>>([
    value,
  ]);
  const [historyIndex, setHistoryIndex] = React.useState(0);

  const validation = React.useMemo(() => validatePolygon(value), [value]);

  const commitPolygon = React.useCallback(
    (nextPolygon: GeoJsonPolygon | null, pushHistory = true) => {
      const result = validatePolygon(nextPolygon);
      onChange(nextPolygon, result.valid ? result.approxAreaSqm : null);
      setManualText(formatPolygonToCoordinateLines(nextPolygon));

      if (pushHistory) {
        setHistory((prev) => {
          const sliced = prev.slice(0, historyIndex + 1);
          return [...sliced, nextPolygon];
        });
        setHistoryIndex((idx) => idx + 1);
      }
    },
    [historyIndex, onChange],
  );

  const syncPolygonToDraw = React.useCallback(
    (polygon: GeoJsonPolygon | null) => {
      const draw = drawRef.current;
      if (!draw) return;
      syncingFromExternalRef.current = true;
      try {
        draw.clear();
        if (polygon) {
          draw.addFeatures([
            {
              type: "Feature",
              geometry: polygon,
              properties: { mode: "polygon" },
            },
          ]);
        }
      } catch {
        // Ignore transient sync errors when map style is reloading.
      } finally {
        syncingFromExternalRef.current = false;
      }
    },
    [],
  );

  // Initialize MapLibre GL JS + Terra Draw
  React.useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container,
        style: RASTER_STYLE,
        center: initialCenter,
        zoom: value ? 16 : 13,
      });
    } catch {
      queueMicrotask(() => setMapError(dict.mapEditor.mapUnavailableBody));
      return;
    }

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("error", () => {
      setMapError(dict.mapEditor.mapUnavailableBody);
    });

    map.on("load", () => {
      setMapError(null);
      const draw = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map }),
        modes: [
          new TerraDrawPolygonMode({
            styles: {
              fillColor: "#E6D17B",
              fillOpacity: 0.28,
              outlineColor: "#B45309",
              outlineWidth: 3,
              closingPointColor: "#2C1810",
              closingPointWidth: 5,
            },
          }),
          new TerraDrawSelectMode({
            flags: {
              polygon: {
                feature: {
                  draggable: true,
                  coordinates: {
                    midpoints: true,
                    draggable: true,
                    deletable: true,
                  },
                },
              },
            },
            styles: {
              selectedPolygonColor: "#E6D17B",
              selectedPolygonFillOpacity: 0.32,
              selectedPolygonOutlineColor: "#B45309",
              selectedPolygonOutlineWidth: 3,
              selectionPointColor: "#2C1810",
              selectionPointOutlineColor: "#FFFFFF",
              selectionPointWidth: 6,
              midPointColor: "#B45309",
              midPointWidth: 4,
            },
          }),
        ],
      });

      draw.start();
      draw.setMode(value ? "select" : "polygon");
      setEditorMode(value ? "select" : "polygon");
      drawRef.current = draw;

      if (value) {
        syncPolygonToDraw(value);
        try {
          const [minX, minY, maxX, maxY] = turfBbox({
            type: "Feature",
            properties: {},
            geometry: value,
          });
          map.fitBounds(
            [
              [minX, minY],
              [maxX, maxY],
            ],
            { padding: 56, maxZoom: 18 },
          );
        } catch {
          // Keep initial center if bbox fails.
        }
      }

      draw.on("finish", (finishedId) => {
        if (syncingFromExternalRef.current) return;
        const snapshot = draw.getSnapshot();
        const polygons = snapshot.filter(
          (f) => f.geometry.type === "Polygon",
        );
        // Keep only the most recent polygon so each plot has one clean indicative boundary
        const latest =
          polygons.find((f) => f.id === finishedId) ??
          polygons[polygons.length - 1];

        if (polygons.length > 1 && latest) {
          const staleIds = polygons
            .filter((f) => f.id !== latest.id)
            .map((f) => f.id as string);
          if (staleIds.length > 0) {
            draw.removeFeatures(staleIds);
          }
        }

        if (latest && latest.geometry.type === "Polygon") {
          const geom: GeoJsonPolygon = {
            type: "Polygon",
            coordinates: latest.geometry.coordinates,
          };
          commitPolygon(geom, true);
          draw.setMode("select");
          setEditorMode("select");
        }
      });

      draw.on("change", () => {
        if (syncingFromExternalRef.current) return;
        if (draw.getMode() !== "select") return;
        const snapshot = draw.getSnapshot();
        const poly = snapshot.find((f) => f.geometry.type === "Polygon");
        if (poly && poly.geometry.type === "Polygon") {
          const geom: GeoJsonPolygon = {
            type: "Polygon",
            coordinates: poly.geometry.coordinates,
          };
          const res = validatePolygon(geom);
          onChange(geom, res.valid ? res.approxAreaSqm : null);
          setManualText(formatPolygonToCoordinateLines(geom));
        }
      });
    });

    return () => {
      try {
        drawRef.current?.stop();
      } catch {
        // Ignore cleanup errors if already stopped.
      }
      drawRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // Intentionally initialize once per mount; center/value updates are handled explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch Standard vs Satellite visibility cleanly
  const handleLayerSwitch = (nextLayer: BaseLayer) => {
    setBaseLayer(nextLayer);
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    map.setLayoutProperty(
      "osm-layer",
      "visibility",
      nextLayer === "standard" ? "visible" : "none",
    );
    map.setLayoutProperty(
      "satellite-layer",
      "visibility",
      nextLayer === "satellite" ? "visible" : "none",
    );
  };

  const handleModeChange = (mode: EditorMode) => {
    setEditorMode(mode);
    try {
      drawRef.current?.setMode(mode);
    } catch {
      // Ignore if map is unavailable.
    }
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const nextIndex = historyIndex - 1;
    const target = history[nextIndex];
    setHistoryIndex(nextIndex);
    syncPolygonToDraw(target);
    commitPolygon(target, false);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIndex = historyIndex + 1;
    const target = history[nextIndex];
    setHistoryIndex(nextIndex);
    syncPolygonToDraw(target);
    commitPolygon(target, false);
  };

  const handleConfirmClear = () => {
    setClearDialogOpen(false);
    syncPolygonToDraw(null);
    commitPolygon(null, true);
    handleModeChange("polygon");
  };

  const handleJumpLocation = (event: React.FormEvent) => {
    event.preventDefault();
    setGeoNotice(null);
    const query = searchQuery.trim();
    if (!query) return;

    // Support direct "lat, lng" entry
    const coordMatch = query.match(
      /^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/,
    );
    if (coordMatch) {
      const lat = Number(coordMatch[1]);
      const lng = Number(coordMatch[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        mapRef.current?.flyTo({ center: [lng, lat], zoom: 16 });
        return;
      }
    }

    const lower = query.toLowerCase();
    for (const region of TANZANIA_REGIONS) {
      if (region.name.toLowerCase().includes(lower)) {
        mapRef.current?.flyTo({ center: region.center, zoom: 12 });
        return;
      }
      for (const district of region.districts) {
        if (
          district.name.toLowerCase().includes(lower) ||
          district.wards.some((w) => w.toLowerCase().includes(lower))
        ) {
          mapRef.current?.flyTo({ center: district.center, zoom: 14 });
          return;
        }
      }
    }

    setGeoNotice(
      locale === "sw"
        ? `Hakuna eneo lililopatikana kwa "${query}". Jaribu jina la mkoa/wilaya au weka lat, lng.`
        : `No location matched "${query}". Try a Tanzania region/district or enter lat, lng.`,
    );
  };

  const handleLocateMe = () => {
    setGeoNotice(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoNotice(
        locale === "sw"
          ? "Kivinjari hiki hakiauni huduma ya eneo (GPS)."
          : "Geolocation is not supported in this browser.",
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        mapRef.current?.flyTo({
          center: [position.coords.longitude, position.coords.latitude],
          zoom: 16,
        });
      },
      () => {
        setGeoNotice(
          locale === "sw"
            ? "Ruhusa ya eneo imekataliwa. Sogeza ramani au tafuta eneo kwa mkono."
            : "Location permission was denied. Pan the map or search for the area manually.",
        );
      },
      { timeout: 8000 },
    );
  };

  const handleApplyManualCoordinates = () => {
    setManualError(null);
    const parsed = parseCoordinateLinesToPolygon(manualText);
    const result = validatePolygon(parsed);
    if (!result.valid || !parsed) {
      const code = result.errorCode ?? "INVALID_COORDINATES";
      setManualError(dict.mapEditor.errors[code]);
      return;
    }

    syncPolygonToDraw(parsed);
    commitPolygon(parsed, true);
    try {
      const [minX, minY, maxX, maxY] = turfBbox({
        type: "Feature",
        properties: {},
        geometry: parsed,
      });
      mapRef.current?.fitBounds(
        [
          [minX, minY],
          [maxX, maxY],
        ],
        { padding: 56, maxZoom: 18 },
      );
    } catch {
      // Ignore if map unavailable.
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Location Search + Layer Switcher */}
      <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={handleJumpLocation}
          className="flex flex-1 items-center gap-2"
        >
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={dict.mapEditor.jumpPlaceholder}
            aria-label={dict.mapEditor.jumpPlaceholder}
          />
          <Button type="submit" variant="secondary">
            {dict.mapEditor.jumpButton}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={handleLocateMe}
            aria-label={dict.mapEditor.locateMe}
            title={dict.mapEditor.locateMe}
          >
            <Crosshair className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">{dict.mapEditor.locateMe}</span>
          </Button>
        </form>

        <div
          role="group"
          aria-label="Map layer"
          className="inline-flex rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-0.5"
        >
          <button
            type="button"
            onClick={() => handleLayerSwitch("standard")}
            aria-pressed={baseLayer === "standard"}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[5px] px-3 text-xs font-medium transition-colors ${
              baseLayer === "standard"
                ? "bg-[var(--brand-primary)] text-white"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {dict.mapEditor.standardLayer}
          </button>
          <button
            type="button"
            onClick={() => handleLayerSwitch("satellite")}
            aria-pressed={baseLayer === "satellite"}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[5px] px-3 text-xs font-medium transition-colors ${
              baseLayer === "satellite"
                ? "bg-[var(--brand-primary)] text-white"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
            }`}
          >
            {dict.mapEditor.satelliteLayer}
          </button>
        </div>
      </div>

      {geoNotice && (
        <Alert tone="info" onDismiss={() => setGeoNotice(null)}>
          {geoNotice}
        </Alert>
      )}

      {mapError && (
        <Alert tone="warning" title={dict.mapEditor.mapUnavailableTitle}>
          {mapError}
        </Alert>
      )}

      {/* Drawing Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={editorMode === "polygon" ? "primary" : "secondary"}
            size="sm"
            onClick={() => handleModeChange("polygon")}
            aria-pressed={editorMode === "polygon"}
          >
            <Pentagon className="h-4 w-4" aria-hidden="true" />
            {dict.mapEditor.drawPolygon}
          </Button>
          <Button
            variant={editorMode === "select" ? "primary" : "secondary"}
            size="sm"
            onClick={() => handleModeChange("select")}
            aria-pressed={editorMode === "select"}
            disabled={!value}
          >
            <MousePointerClick className="h-4 w-4" aria-hidden="true" />
            {dict.mapEditor.editVertices}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            {dict.mapEditor.undo}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
            {dict.mapEditor.redo}
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setClearDialogOpen(true)}
            disabled={!value}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {dict.mapEditor.clear}
          </Button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setManualOpen((prev) => !prev)}
          aria-expanded={manualOpen}
        >
          <Keyboard className="h-4 w-4" aria-hidden="true" />
          {dict.mapEditor.manualToggle}
        </Button>
      </div>

      {/* Instructions & Active Mode Banner */}
      <p className="text-xs text-[var(--text-secondary)]">
        {editorMode === "polygon"
          ? dict.mapEditor.activeDrawHint
          : dict.mapEditor.activeSelectHint}{" "}
        ({locationSummary})
      </p>

      {/* Generous Map Canvas */}
      <div className="relative overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface-muted)]">
        <div
          ref={mapContainerRef}
          className="h-[420px] w-full sm:h-[520px]"
          aria-label="Interactive plot boundary map"
        />
      </div>

      {/* Live Approximate Area, Validation & Boundary Trust Readout */}
      <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <BoundaryTrustBadge source={boundarySource} locale={locale} showDetail />
          {value && validation.valid ? (
            <AreaDisplay
              areaSqm={validation.approxAreaSqm}
              isApproximate
              secondaryUnit="acres"
              locale={locale}
              className="text-base"
            />
          ) : (
            <span className="text-sm text-[var(--text-muted)]">
              {dict.mapEditor.noBoundaryYet}
            </span>
          )}
        </div>

        {value && !validation.valid && validation.errorCode && (
          <Alert tone="danger" className="sm:max-w-md">
            {dict.mapEditor.errors[validation.errorCode]}
          </Alert>
        )}
      </div>

      {/* Accessible Keyboard / Coordinate Entry Fallback */}
      {manualOpen && (
        <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {dict.mapEditor.manualToggle} (WGS 84: longitude, latitude — one
            corner per line)
          </p>
          <Textarea
            rows={5}
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder={"39.3221, -6.8852\n39.3225, -6.8852\n39.3225, -6.8855\n39.3221, -6.8855"}
            className="font-mono text-xs"
          />
          {manualError && (
            <p role="alert" className="text-xs font-medium text-[var(--status-danger-fg)]">
              {manualError}
            </p>
          )}
          <div className="flex justify-end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleApplyManualCoordinates}
            >
              {dict.mapEditor.applyCoordinates}
            </Button>
          </div>
        </div>
      )}

      {/* Destructive Clear Confirmation Dialog */}
      <Dialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        title={dict.mapEditor.clearConfirmTitle}
        description={dict.mapEditor.clearConfirmBody}
        closeLabel={dict.common.close}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setClearDialogOpen(false)}
            >
              {dict.common.cancel}
            </Button>
            <Button variant="danger" onClick={handleConfirmClear}>
              {dict.mapEditor.clear}
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">
          {locationSummary}
        </p>
      </Dialog>
    </div>
  );
}
