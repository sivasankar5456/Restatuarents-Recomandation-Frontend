import { useEffect, useRef, useState } from "react";
import { fetchMetadata, fetchRecommendations } from "./api/client";
import { PreferenceForm } from "./components/PreferenceForm";
import { RecommendationCard } from "./components/RecommendationCard";
import { SummaryBanner } from "./components/SummaryBanner";
import type {
  MetadataResponse,
  RecommendationApiResponse,
  RecommendationRequest,
} from "./types/api";

const INITIAL_REQUEST: RecommendationRequest = {
  location: "Koramangala",
  budget: "medium",
  cuisines: ["Italian"],
  min_rating: 4.0,
  preferences: "family-friendly",
  online_order: null,
  book_table: null,
  top_k: 5,
};

export function App() {
  const [metadata, setMetadata] = useState<MetadataResponse | null>(null);
  const [metadataError, setMetadataError] = useState<string | null>(null);
  const [request, setRequest] = useState<RecommendationRequest>(INITIAL_REQUEST);
  const [response, setResponse] = useState<RecommendationApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchMetadata(controller.signal)
      .then((data) => {
        setMetadata(data);
        setMetadataError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setMetadataError(
          err instanceof Error ? err.message : "Failed to load restaurant metadata.",
        );
      });

    return () => {
      controller.abort();
      activeAbortRef.current?.abort();
    };
  }, []);

  const runSearch = async (payload: RecommendationRequest) => {
    // EC-5.1: Abort any previous in-flight request on rapid re-submissions
    activeAbortRef.current?.abort();
    const controller = new AbortController();
    activeAbortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchRecommendations(payload, controller.signal);
      setResponse(data);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Failed to fetch recommendations.");
      setResponse(null);
    } finally {
      if (activeAbortRef.current === controller) {
        setLoading(false);
      }
    }
  };

  const handleSelectSupportedLocation = (location: string) => {
    const updated = { ...request, location };
    setRequest(updated);
    void runSearch(updated);
  };

  const handleReset = () => {
    activeAbortRef.current?.abort();
    setLoading(false);
    setError(null);
    setResponse(null);
    setRequest({
      location: "",
      budget: "any",
      cuisines: [],
      min_rating: 0,
      preferences: "",
      online_order: null,
      book_table: null,
      top_k: 5,
    });
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>AI Restaurant Recommendations</h1>
          <p className="subtitle">
            Grounded Zomato Bengaluru discovery powered by structured filtering and Groq LLM
            reasoning.
          </p>
        </div>
      </header>

      <main className="app-layout">
        <aside className="sidebar-column">
          {metadataError && (
            <div className="banner banner-error" role="alert">
              <span>
                <strong>Catalog metadata unavailable:</strong> {metadataError}
              </span>
            </div>
          )}
          <PreferenceForm
            metadata={metadata}
            value={request}
            loading={loading}
            onChange={setRequest}
            onSubmit={(req) => void runSearch(req)}
            onReset={handleReset}
          />
        </aside>

        <section className="results-column" aria-label="Recommendation results">
          {loading && (
            <div className="loading-box">
              <progress aria-label="Loading restaurant recommendations" />
              <span>Filtering catalog and ranking picks with AI...</span>
            </div>
          )}

          <SummaryBanner
            response={response}
            error={error}
            onSelectLocation={handleSelectSupportedLocation}
            onRetry={() => void runSearch(request)}
          />

          {!loading && !error && !response && (
            <div className="empty-state">
              <h2>Ready to discover places to eat</h2>
              <p>
                Choose a Bengaluru neighborhood, budget tier, cuisines, and dining preferences,
                then click <strong>Find Restaurants</strong>.
              </p>
            </div>
          )}

          {response && response.recommendations.length > 0 && (
            <div className="card-grid">
              {response.recommendations.map((item) => (
                <RecommendationCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
