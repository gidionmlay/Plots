import type { PlotRepository } from "@/services/repositories/plot-repository";
import type {
  PlotListingStatus,
  PlotRecord,
  PlotRecordInput,
} from "@/types/plot";
import { SAMPLE_DEMO_PLOTS } from "./sample-plots";

const STORAGE_KEY = "ardhi_market_demo_plots_v1";

function readStoredPlots(): PlotRecord[] {
  if (typeof window === "undefined") {
    return SAMPLE_DEMO_PLOTS.map((plot) => ({ ...plot }));
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return SAMPLE_DEMO_PLOTS.map((plot) => ({ ...plot }));
    }
    const parsed = JSON.parse(raw) as PlotRecord[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return SAMPLE_DEMO_PLOTS.map((plot) => ({ ...plot }));
    }
    return parsed;
  } catch {
    return SAMPLE_DEMO_PLOTS.map((plot) => ({ ...plot }));
  }
}

function writeStoredPlots(plots: PlotRecord[]): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plots));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

/**
 * Prototype mock repository with browser localStorage persistence so broker
 * drafts and drawn polygons survive page reloads during prototype testing.
 */
export class MockPlotRepository implements PlotRepository {
  async listPlots(): Promise<PlotRecord[]> {
    return readStoredPlots().sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }

  async getPlotById(id: string): Promise<PlotRecord | null> {
    const match = readStoredPlots().find((plot) => plot.id === id);
    return match ? { ...match } : null;
  }

  async savePlot(input: PlotRecordInput): Promise<PlotRecord> {
    const plots = readStoredPlots();
    const now = new Date().toISOString();
    const id =
      input.id && input.id.trim()
        ? input.id
        : `demo-plot-${Date.now().toString(36)}`;

    const record: PlotRecord = {
      ...input,
      id,
      updatedAt: now,
      isDemoData: true,
    };

    const existingIndex = plots.findIndex((p) => p.id === id);
    if (existingIndex >= 0) {
      plots[existingIndex] = record;
    } else {
      plots.unshift(record);
    }

    writeStoredPlots(plots);
    return record;
  }

  async updatePlotStatus(
    id: string,
    status: PlotListingStatus,
  ): Promise<PlotRecord | null> {
    const plots = readStoredPlots();
    const index = plots.findIndex((p) => p.id === id);
    if (index < 0) {
      return null;
    }

    const updated: PlotRecord = {
      ...plots[index],
      status,
      updatedAt: new Date().toISOString(),
    };
    plots[index] = updated;
    writeStoredPlots(plots);
    return updated;
  }
}
