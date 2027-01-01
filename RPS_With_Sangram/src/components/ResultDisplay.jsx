function getStreakNote(streak) {
  if (streak >= 5) return `${streak} wins in a row`;
  if (streak >= 3) return `${streak}-win streak`;
  if (streak === 2) return '2 wins in a row';
  return null;
}

export default function ResultDisplay({
  gameResult,
  isPlaying,
  playerChoice,
  computerChoice,
  currentStreak,
}) {
  const streakNote = getStreakNote(currentStreak);

  if (isPlaying) {
    return (
      <div className="result-bar" aria-live="polite">
        <div className="result-primary">
          <span className="result-status is-idle">Evaluating round</span>
          <span className="result-detail">Waiting for computer response.</span>
        </div>
      </div>
    );
  }

  if (!gameResult) {
    return (
      <div className="result-bar" aria-live="polite">
        <div className="result-primary">
          <span className="result-status is-idle">Choose your move to start!</span>
          <span className="result-detail">Rock beats Scissors, Scissors beats Paper, Paper beats Rock.</span>
        </div>
      </div>
    );
  }

  const copy = {
    win: {
      label: 'You Win',
      className: 'is-win',
      detail: `${playerChoice.name} defeats ${computerChoice.name}.`,
    },
    lose: {
      label: 'You Lose',
      className: 'is-lose',
      detail: `${computerChoice.name} defeats ${playerChoice.name}.`,
    },
    draw: {
      label: 'Draw',
      className: 'is-draw',
      detail: `Both selected ${playerChoice.name}.`,
    },
  }[gameResult];

  return (
    <div className="result-bar" aria-live="polite">
      <div className="result-primary">
        <span className={`result-status ${copy.className}`}>{copy.label}</span>
        <span className="result-detail">{copy.detail}</span>
      </div>
      {gameResult === 'win' && streakNote && (
        <span className="result-streak">{streakNote}</span>
      )}
    </div>
  );
}