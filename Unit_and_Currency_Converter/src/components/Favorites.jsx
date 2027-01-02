import { Star, Trash2, ArrowRight } from 'lucide-react';

export default function Favorites({ favorites, onSelect, onRemove }) {
  return (
    <section className="panel-card">
      <div className="panel-header">
        <div className="panel-title-group">
          <Star size={16} className="accent-icon" />
          <h2>Favorites</h2>
        </div>
        <span className="count-badge">{favorites.length}</span>
      </div>

      {favorites.length === 0 ? (
        <p className="empty-state">
          No favorites saved yet. Click the star icon in the converter to pin frequent pairs.
        </p>
      ) : (
        <ul className="compact-list">
          {favorites.map((fav) => (
            <li key={fav.id} className="compact-item">
              <button
                type="button"
                className="compact-item-main"
                onClick={() => onSelect(fav)}
              >
                <span className="item-pair">
                  <strong>{fav.fromLabel}</strong>
                  <ArrowRight size={13} className="muted-icon" />
                  <strong>{fav.toLabel}</strong>
                </span>
                <span className="item-meta">{fav.categoryLabel}</span>
              </button>
              <button
                type="button"
                className="icon-btn-subtle danger"
                onClick={() => onRemove(fav.id)}
                title="Remove from favorites"
                aria-label={`Remove ${fav.fromLabel} to ${fav.toLabel} from favorites`}
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}