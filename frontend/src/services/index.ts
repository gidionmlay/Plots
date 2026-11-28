import { env } from "@/config/env";
import { MockPlotRepository } from "@/mocks/mock-plot-repository";
import { ApiPlotRepository } from "@/services/repositories/api-plot-repository";
import type { PlotRepository } from "@/services/repositories/plot-repository";

export function createPlotRepository(): PlotRepository {
  if (env.dataSource === "api") {
    return new ApiPlotRepository();
  }
  return new MockPlotRepository();
}

export { apiRequest, ApiClientError, fetchApiHealth } from "./api-client";
export type { PlotRepository } from "./repositories/plot-repository";

