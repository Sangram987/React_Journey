export default function Header({ isPlaying, roundNumber }) {
  const statusText = isPlaying
    ? 'Selecting move'
    : roundNumber === 0
      ? 'Ready'
      : `Round ${roundNumber}`;

  return (
    <header className="header">
      <div>
        <h1 className="header-title">GESTURE CLASH</h1>
        <span className="header-subtitle">Rock, Paper, Scissors</span>
      </div>

      <div className="header-status" aria-live="polite">
        <span className={`status-dot ${isPlaying ? 'is-active' : ''}`} />
        <span>{statusText}</span>
      </div>
    </header>
  );
}