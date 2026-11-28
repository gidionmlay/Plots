import { apiRequest } from "@/services/api-client";
import type { PlotRepository } from "@/services/repositories/plot-repository";
import type {
  PlotListingStatus,
  PlotRecord,
  PlotRecordInput,
} from "@/types/plot";

/**
 * FastAPI-backed plot repository placeholder prepared for backend integration.
 */
export class ApiPlotRepository implements PlotRepository {
  async listPlots(): Promise<PlotRecord[]> {
    return apiRequest<PlotRecord[]>("/api/v1/plots");
  }

  async getPlotById(id: string): Promise<PlotRecord | null> {
    return apiRequest<PlotRecord | null>(`/api/v1/plots/${encodeURIComponent(id)}`);
  }

  async savePlot(input: PlotRecordInput): Promise<PlotRecord> {
    if (input.id) {
      return apiRequest<PlotRecord>(
        `/api/v1/plots/${encodeURIComponent(input.id)}`,
        {
          method: "PUT",
          body: JSON.stringify(input),
        },
      );
    }
    return apiRequest<PlotRecord>("/api/v1/plots", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async updatePlotStatus(
    id: string,
    status: PlotListingStatus,
  ): Promise<PlotRecord | null> {
    return apiRequest<PlotRecord>(
      `/api/v1/plots/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
    );
  }
}
