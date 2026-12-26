import type { RecommendationItem } from "../types/api";

interface RecommendationCardProps {
  item: RecommendationItem;
}

const MAX_VISIBLE_CUISINES = 5;

export function RecommendationCard({ item }: RecommendationCardProps) {
  const visibleCuisines = item.cuisines.slice(0, MAX_VISIBLE_CUISINES);
  const extraCuisineCount = Math.max(0, item.cuisines.length - MAX_VISIBLE_CUISINES);

  return (
    <article className="rec-card">
      <header className="rec-card-header">
        <div className="rec-title-block">
          <span className="rank-pill" aria-label={`Rank ${item.rank}`}>
            #{item.rank}
          </span>
          <div className="rec-name-wrap">
            <h3>
              {item.url ? (
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.name}
                </a>
              ) : (
                item.name
              )}
            </h3>
            <p className="rec-subline">
              {item.location}
              {item.rest_type.length > 0 ? ` • ${item.rest_type.join(", ")}` : ""}
            </p>
          </div>
        </div>

        <div className="rec-metrics">
          {item.rating !== null ? (
            <span className="rating-badge" aria-label={`Rated ${item.rating} out of 5`}>
              ★ {item.rating.toFixed(1)}
              <small> ({item.votes.toLocaleString("en-IN")})</small>
            </span>
          ) : (
            <span className="rating-badge rating-new">
              {item.is_new ? "New" : "Unrated"}
            </span>
          )}
          <span className="cost-badge">
            {item.cost_for_two !== null ? `₹${item.cost_for_two} for two` : "Cost N/A"}
          </span>
        </div>
      </header>

      <div className="rec-body">
        {visibleCuisines.length > 0 && (
          <ul className="tag-row" aria-label="Cuisines">
            {visibleCuisines.map((cuisine) => (
              <li key={cuisine} className="tag tag-cuisine">
                {cuisine}
              </li>
            ))}
            {extraCuisineCount > 0 && (
              <li className="tag tag-muted">+{extraCuisineCount} more</li>
            )}
          </ul>
        )}

        {(item.online_order || item.book_table || item.fit_tags.length > 0) && (
          <ul className="tag-row" aria-label="Highlights and services">
            {item.fit_tags.map((tag) => (
              <li key={tag} className="tag tag-fit">
                {tag}
              </li>
            ))}
            {item.online_order && <li className="tag tag-service">Online Order</li>}
            {item.book_table && <li className="tag tag-service">Book Table</li>}
          </ul>
        )}

        {item.dish_liked.length > 0 && (
          <p className="rec-dishes">
            <strong>Popular dishes:</strong> {item.dish_liked.slice(0, 4).join(", ")}
          </p>
        )}

        <p className="rec-explanation">{item.explanation}</p>
      </div>

      {item.address && (
        <footer className="rec-footer">
          <span>{item.address}</span>
        </footer>
      )}
    </article>
  );
}
