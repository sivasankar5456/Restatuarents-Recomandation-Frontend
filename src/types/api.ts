export type BudgetFilter = "any" | "low" | "medium" | "high";

export interface MetadataResponse {
  locations: Array<{ name: string; count: number }>;
  city_zones: string[];
  cuisines: string[];
  budget_tiers: {
    low: { max: number };
    medium: { min: number; max: number };
    high: { min: number };
  };
}

export interface RecommendationRequest {
  location: string;
  budget: BudgetFilter;
  cuisines: string[];
  min_rating: number;
  preferences: string;
  online_order: boolean | null;
  book_table: boolean | null;
  top_k: number;
}

export interface RecommendationItem {
  rank: number;
  id: string;
  name: string;
  location: string;
  address: string | null;
  url: string | null;
  cuisines: string[];
  rest_type: string[];
  rating: number | null;
  is_new: boolean;
  votes: number;
  cost_for_two: number | null;
  online_order: boolean;
  book_table: boolean;
  dish_liked: string[];
  fit_tags: string[];
  explanation: string;
}

export interface RecommendationApiResponse {
  status: "ok" | "no_matches" | "unsupported_location";
  message?: string;
  supported_locations?: string[];
  query_metadata: {
    total_candidates_matched: number;
    candidates_evaluated_by_llm: number;
    applied_relaxations: string[];
    fallback_used: boolean;
    latency_ms: number;
  };
  summary: string;
  recommendations: RecommendationItem[];
}
