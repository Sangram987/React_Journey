import { Volume2, VolumeX } from 'lucide-react';

const STATUS_LABELS = {
  idle: 'Ready',
  playing: 'Running',
  paused: 'Paused',
  gameOver: 'Game Over',
  won: 'Board Cleared',
};

function Header({ gameStatus, soundEnabled, onToggleSound }) {
  return (
    <header className="sg-header">
      <div className="sg-brand">
        <h1 className="sg-title">SNAKE GRID</h1>
        <p className="sg-subtitle">Classic Snake Challenge</p>
      </div>

      <div className="sg-header-actions">
        <div className={`sg-status-pill sg-status-${gameStatus}`}>
          <span className="sg-status-dot" aria-hidden="true" />
          <span>{STATUS_LABELS[gameStatus] || 'Ready'}</span>
        </div>

        <button
          type="button"
          className="sg-icon-btn"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
        >
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>
    </header>
  );
}

export default Header;