import { History, Trash2, ArrowRight } from 'lucide-react';
import { formatTimestamp } from '../utils/formatNumber';

export default function RecentHistory({ history, onSelect, onClear }) {
  return (
    <section className="panel-card">
      <div className="panel-header">
        <div className="panel-title-group">
          <History size={16} className="accent-icon" />
          <h2>Recent History</h2>
        </div>
        {history.length > 0 && (
          <button type="button" className="text-btn danger" onClick={onClear}>
            <Trash2 size={14} />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="empty-state">
          Completed conversions will appear here automatically.
        </p>
      ) : (
        <div className="history-scroll">
          <ul className="compact-list">
            {history.map((entry) => (
              <li key={entry.id} className="compact-item">
                <button
                  type="button"
                  className="compact-item-main"
                  onClick={() => onSelect(entry)}
                >
                  <div className="history-row">
                    <span className="item-pair">
                      <strong>
                        {entry.amountFormatted} {entry.fromSymbol}
                      </strong>
                      <ArrowRight size={13} className="muted-icon" />
                      <strong className="accent-text">
                        {entry.resultFormatted} {entry.toSymbol}
                      </strong>
                    </span>
                    <span className="category-pill">{entry.categoryLabel}</span>
                  </div>
                  <span className="item-meta">{formatTimestamp(entry.timestamp)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}