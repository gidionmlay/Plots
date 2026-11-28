export type DataSourceMode = "mock" | "api";

const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
const rawDataSource = process.env.NEXT_PUBLIC_DATA_SOURCE?.trim();

function resolveDataSource(value: string | undefined): DataSourceMode {
  if (value === "api") {
    return "api";
  }
  return "mock";
}

export const env = {
  apiBaseUrl: (rawApiBaseUrl || "http://127.0.0.1:8000").replace(/\/+$/, ""),
  dataSource: resolveDataSource(rawDataSource),
} as const;

