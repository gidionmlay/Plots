import type {
  PlotListingStatus,
  PlotRecord,
  PlotRecordInput,
} from "@/types/plot";

/**
 * Data-access contract for plot records.
 * Implemented by both the prototype mock repository and the future FastAPI repository
 * so UI components can switch to live API data without rewrites.
 */
export interface PlotRepository {
  listPlots(): Promise<PlotRecord[]>;
  getPlotById(id: string): Promise<PlotRecord | null>;
  savePlot(input: PlotRecordInput): Promise<PlotRecord>;
  updatePlotStatus(
    id: string,
    status: PlotListingStatus,
  ): Promise<PlotRecord | null>;
}
