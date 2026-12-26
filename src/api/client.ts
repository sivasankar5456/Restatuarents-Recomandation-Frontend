import type {
  MetadataResponse,
  RecommendationApiResponse,
  RecommendationRequest,
} from "../types/api";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

function buildUrl(path: string): string {
  // In local dev without an explicit base URL, use relative /api path for Vite proxy.
  if (!API_BASE_URL || API_BASE_URL === "http://localhost:3000") {
    return path;
  }
  return `${API_BASE_URL}${path}`;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string; error?: string };
    return body.message || body.error || `Request failed with HTTP ${response.status}`;
  } catch {
    return `Request failed with HTTP ${response.status}`;
  }
}

export async function fetchMetadata(signal?: AbortSignal): Promise<MetadataResponse> {
  const response = await fetch(buildUrl("/api/v1/metadata"), {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  return (await response.json()) as MetadataResponse;
}

export async function fetchRecommendations(
  payload: RecommendationRequest,
  signal?: AbortSignal,
): Promise<RecommendationApiResponse> {
  const response = await fetch(buildUrl("/api/v1/recommendations"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  return (await response.json()) as RecommendationApiResponse;
}
