export default function ScoreBoard({
  playerScore,
  computerScore,
  drawCount,
  currentStreak,
  longestStreak,
}) {
  return (
    <section className="scoreboard-wrap" aria-label="Scoreboard">
      <div className="scoreboard-main">
        <div className="score-cell">
          <span className="score-label">Player Wins</span>
          <span className="score-value" key={`p-${playerScore}`}>
            {playerScore}
          </span>
        </div>

        <div className="score-cell">
          <span className="score-label">Computer Wins</span>
          <span className="score-value" key={`c-${computerScore}`}>
            {computerScore}
          </span>
        </div>

        <div className="score-cell">
          <span className="score-label">Draws</span>
          <span className="score-value" key={`d-${drawCount}`}>
            {drawCount}
          </span>
        </div>
      </div>

      <div className="streak-box">
        <span className="score-label">Current Streak</span>
        <span className="score-value" key={`s-${currentStreak}`}>
          {currentStreak}
        </span>
        <span className="score-meta">Best: {longestStreak}</span>
      </div>
    </section>
  );
}