import { useId, useState, type FormEvent } from "react";
import type { BudgetFilter, MetadataResponse, RecommendationRequest } from "../types/api";

interface PreferenceFormProps {
  metadata: MetadataResponse | null;
  value: RecommendationRequest;
  loading: boolean;
  onChange: (next: RecommendationRequest) => void;
  onSubmit: (request: RecommendationRequest) => void;
  onReset: () => void;
}

const BUDGET_OPTIONS: Array<{ value: BudgetFilter; label: string; hint: string }> = [
  { value: "any", label: "Any", hint: "All prices" },
  { value: "low", label: "Low", hint: "≤ ₹500" },
  { value: "medium", label: "Medium", hint: "₹501–₹1,200" },
  { value: "high", label: "High", hint: "> ₹1,200" },
];

const QUICK_PREFERENCES = [
  "family-friendly",
  "quick service",
  "romantic ambiance",
  "desserts",
] as const;

const PERSONA_PRESETS: Array<{ label: string; request: RecommendationRequest }> = [
  {
    label: "Quick Budget",
    request: {
      location: "Indiranagar",
      budget: "low",
      cuisines: ["South Indian"],
      min_rating: 0,
      preferences: "quick service, online order",
      online_order: true,
      book_table: null,
      top_k: 5,
    },
  },
  {
    label: "Family Dinner",
    request: {
      location: "Koramangala",
      budget: "medium",
      cuisines: ["Italian"],
      min_rating: 4.0,
      preferences: "family-friendly, table booking",
      online_order: null,
      book_table: true,
      top_k: 5,
    },
  },
  {
    label: "Date Night",
    request: {
      location: "Bangalore",
      budget: "high",
      cuisines: [],
      min_rating: 4.0,
      preferences: "romantic ambiance",
      online_order: null,
      book_table: true,
      top_k: 5,
    },
  },
  {
    label: "Café Explorer",
    request: {
      location: "Jayanagar",
      budget: "medium",
      cuisines: ["Cafe"],
      min_rating: 0,
      preferences: "pasta, coffee, desserts",
      online_order: null,
      book_table: null,
      top_k: 5,
    },
  },
];

export function PreferenceForm({
  metadata,
  value,
  loading,
  onChange,
  onSubmit,
  onReset,
}: PreferenceFormProps) {
  const formHeadingId = useId();
  const locationId = useId();
  const locationListId = useId();
  const locationHintId = useId();
  const cuisineInputId = useId();
  const cuisineListId = useId();
  const ratingId = useId();
  const prefsId = useId();
  const topKId = useId();

  const [cuisineDraft, setCuisineDraft] = useState("");

  const addCuisine = (rawCuisine: string) => {
    const trimmed = rawCuisine.trim();
    if (!trimmed) return;
    if (value.cuisines.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setCuisineDraft("");
      return;
    }
    onChange({ ...value, cuisines: [...value.cuisines, trimmed] });
    setCuisineDraft("");
  };

  const removeCuisine = (cuisineToRemove: string) => {
    onChange({
      ...value,
      cuisines: value.cuisines.filter((c) => c !== cuisineToRemove),
    });
  };

  const isPreferenceActive = (token: string): boolean =>
    value.preferences.toLowerCase().includes(token.toLowerCase());

  const togglePreferenceToken = (token: string) => {
    const current = value.preferences.trim();
    if (isPreferenceActive(token)) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const next = current
        .replace(new RegExp(`(?:,\\s*)?${escaped}(?:\\s*,)?`, "i"), ", ")
        .replace(/^,\s*|,\s*$/g, "")
        .replace(/\s{2,}/g, " ")
        .trim();
      onChange({ ...value, preferences: next });
      return;
    }
    const next = current ? `${current}, ${token}` : token;
    onChange({ ...value, preferences: next.slice(0, 500) });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(value);
  };

  return (
    <search className="panel">
      <h2 id={formHeadingId} className="panel-title">
        Dining Preferences
      </h2>

      <form className="pref-form" aria-labelledby={formHeadingId} onSubmit={handleSubmit}>
        <div className="field-group">
          <span className="field-hint">Quick Persona Presets (fills form)</span>
          <div className="chip-list" role="group" aria-label="Persona presets">
            {PERSONA_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="chip"
                onClick={() => onChange(preset.request)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor={locationId}>Location (Bengaluru area or city-wide)</label>
          <span id={locationHintId} className="field-hint">
            Try Koramangala, Indiranagar, HSR, or Bangalore
          </span>
          <input
            id={locationId}
            name="location"
            type="search"
            list={locationListId}
            value={value.location}
            onChange={(e) => onChange({ ...value, location: e.target.value })}
            aria-describedby={locationHintId}
            placeholder="e.g., Koramangala or Bangalore"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          <datalist id={locationListId}>
            <option value="Bangalore">All Bengaluru</option>
            {metadata?.locations.map((loc) => (
              <option key={loc.name} value={loc.name}>
                {loc.name} ({loc.count})
              </option>
            ))}
          </datalist>
        </div>

        <fieldset className="fieldset-group">
          <legend>Budget (for two people)</legend>
          <div className="radio-grid">
            {BUDGET_OPTIONS.map((option) => (
              <label key={option.value} className="choice-card">
                <input
                  type="radio"
                  name="budget"
                  value={option.value}
                  checked={value.budget === option.value}
                  onChange={() => onChange({ ...value, budget: option.value })}
                />
                <span className="choice-title">{option.label}</span>
                <span className="choice-hint">{option.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field-group">
          <label htmlFor={cuisineInputId}>Cuisines</label>
          <div className="inline-add-row">
            <input
              id={cuisineInputId}
              name="cuisineDraft"
              type="text"
              list={cuisineListId}
              value={cuisineDraft}
              onChange={(e) => setCuisineDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && cuisineDraft.trim()) {
                  e.preventDefault();
                  addCuisine(cuisineDraft);
                }
              }}
              placeholder="e.g., Italian, South Indian"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => addCuisine(cuisineDraft)}
            >
              Add
            </button>
          </div>
          <datalist id={cuisineListId}>
            {metadata?.cuisines.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>

          {value.cuisines.length > 0 && (
            <ul className="chip-list" aria-label="Selected cuisines">
              {value.cuisines.map((cuisine) => (
                <li key={cuisine}>
                  <button
                    type="button"
                    className="chip chip-selected"
                    onClick={() => removeCuisine(cuisine)}
                    aria-label={`Remove ${cuisine}`}
                  >
                    {cuisine} <span aria-hidden="true">×</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="field-group">
          <div className="label-row">
            <label htmlFor={ratingId}>Minimum Rating</label>
            <span className="rating-readout">
              {value.min_rating > 0 ? `${value.min_rating.toFixed(1)}+ ★` : "Any"}
            </span>
          </div>
          <input
            id={ratingId}
            name="min_rating"
            type="range"
            min={0}
            max={4.5}
            step={0.5}
            value={value.min_rating}
            onChange={(e) => onChange({ ...value, min_rating: Number(e.target.value) })}
          />
        </div>

        <fieldset className="fieldset-group">
          <legend>Service Options</legend>
          <div className="checkbox-row">
            <label className="checkbox-item">
              <input
                type="checkbox"
                name="online_order"
                checked={value.online_order === true}
                onChange={(e) =>
                  onChange({ ...value, online_order: e.target.checked ? true : null })
                }
              />
              <span>Online ordering</span>
            </label>
            <label className="checkbox-item">
              <input
                type="checkbox"
                name="book_table"
                checked={value.book_table === true}
                onChange={(e) =>
                  onChange({ ...value, book_table: e.target.checked ? true : null })
                }
              />
              <span>Table booking</span>
            </label>
          </div>
        </fieldset>

        <div className="field-group">
          <label htmlFor={prefsId}>Additional Preferences</label>
          <div className="chip-list" role="group" aria-label="Quick preference presets">
            {QUICK_PREFERENCES.map((preset) => {
              const active = isPreferenceActive(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  className={`chip ${active ? "chip-selected" : ""}`}
                  aria-pressed={active}
                  onClick={() => togglePreferenceToken(preset)}
                >
                  {preset}
                </button>
              );
            })}
          </div>
          <input
            id={prefsId}
            name="preferences"
            type="text"
            maxLength={500}
            value={value.preferences}
            onChange={(e) => onChange({ ...value, preferences: e.target.value })}
            placeholder="e.g., cozy ambiance, biryani, wood fired pizza"
          />
        </div>

        <div className="field-group">
          <label htmlFor={topKId}>Number of Recommendations</label>
          <select
            id={topKId}
            name="top_k"
            value={value.top_k}
            onChange={(e) => onChange({ ...value, top_k: Number(e.target.value) })}
          >
            <option value={3}>Top 3</option>
            <option value={5}>Top 5</option>
            <option value={8}>Top 8</option>
            <option value={10}>Top 10</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {loading ? "Finding Matches..." : "Find Restaurants"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Reset
          </button>
        </div>
      </form>
    </search>
  );
}
