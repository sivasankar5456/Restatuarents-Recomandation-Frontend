import type { RecommendationApiResponse } from "../types/api";

interface SummaryBannerProps {
  response: RecommendationApiResponse | null;
  error: string | null;
  onSelectLocation: (location: string) => void;
  onRetry: () => void;
}

export function SummaryBanner({
  response,
  error,
  onSelectLocation,
  onRetry,
}: SummaryBannerProps) {
  if (error) {
    return (
      <div className="banner banner-error" role="alert">
        <div>
          <strong>Unable to load recommendations:</strong> {error}
        </div>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (!response) return null;

  if (response.status === "unsupported_location") {
    return (
      <section className="banner banner-warning" role="status" aria-live="polite">
        <p className="banner-heading">
          <strong>Outside Dataset Coverage:</strong> {response.message ?? response.summary}
        </p>
        {response.supported_locations && response.supported_locations.length > 0 && (
          <div className="supported-areas">
            <span className="field-hint">Try one of these Bengaluru areas:</span>
            <div className="chip-list">
              {response.supported_locations.slice(0, 8).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  className="chip"
                  onClick={() => onSelectLocation(loc)}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (response.status === "no_matches") {
    return (
      <section className="banner banner-warning" role="status" aria-live="polite">
        <p className="banner-heading">
          <strong>No Matches Found:</strong> {response.message ?? response.summary}
        </p>
      </section>
    );
  }

  const { query_metadata: meta } = response;

  return (
    <section className="summary-stack" aria-live="polite">
      {meta.applied_relaxations.length > 0 && (
        <div className="banner banner-info" role="status">
          <strong>Filters relaxed to find enough options:</strong>{" "}
          {meta.applied_relaxations.join(" • ")}
        </div>
      )}

      <div className="banner banner-summary" role="status">
        <div className="summary-header">
          <h2>AI Recommendation Summary</h2>
          <div className="meta-badges">
            <span className="badge">
              {meta.fallback_used ? "Deterministic Fallback" : "Groq AI Ranked"}
            </span>
            <span className="badge">
              {meta.total_candidates_matched} matched • {Math.round(meta.latency_ms)} ms
            </span>
          </div>
        </div>
        <p className="summary-text">{response.summary}</p>
      </div>
    </section>
  );
}
