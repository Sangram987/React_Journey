function ScoreBoard({ score, bestScore, snakeLength, level }) {
  return (
    <section className="sg-scoreboard" aria-label="Game statistics">
      <div className="sg-stat">
        <span className="sg-stat-label">Score</span>
        <span className="sg-stat-value" key={`score-${score}`}>
          {score}
        </span>
      </div>
      <div className="sg-stat">
        <span className="sg-stat-label">Best</span>
        <span className="sg-stat-value">{bestScore}</span>
      </div>
      <div className="sg-stat">
        <span className="sg-stat-label">Length</span>
        <span className="sg-stat-value">{snakeLength}</span>
      </div>
      <div className="sg-stat">
        <span className="sg-stat-label">Level</span>
        <span className="sg-stat-value">{level}</span>
      </div>
    </section>
  );
}

export default ScoreBoard;