import { RotateCcw } from 'lucide-react';

function GameOver({ score, bestScore, isWin, onPlayAgain }) {
  return (
    <div className="sg-overlay" role="dialog" aria-modal="true" aria-labelledby="gameover-title">
      <div className="sg-overlay-card">
        <h2 id="gameover-title" className="sg-overlay-title">
          {isWin ? 'BOARD CLEARED' : 'GAME OVER'}
        </h2>
        <div className="sg-overlay-stats">
          <p>
            Your final score: <strong>{score}</strong>
          </p>
          <p>
            Best score: <strong>{bestScore}</strong>
          </p>
        </div>
        <button type="button" className="sg-btn sg-btn-primary" onClick={onPlayAgain}>
          <RotateCcw size={16} />
          Play Again
        </button>
      </div>
    </div>
  );
}

export default GameOver;