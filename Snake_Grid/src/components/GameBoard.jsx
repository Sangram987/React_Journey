import { Play } from 'lucide-react';
import Snake from './Snake';
import Food from './Food';
import GameOver from './GameOver';
import { GRID_SIZE } from '../utils/gameLogic';

function GameBoard({
  snake,
  food,
  gameStatus,
  score,
  bestScore,
  foodPulse,
  onStart,
  onResume,
  onRestart,
}) {
  return (
    <div className="sg-board-wrapper">
      <div
        className={`sg-board ${foodPulse ? 'sg-board-pulse' : ''}`}
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
        }}
        role="grid"
        aria-label="Snake game board"
      >
        <Snake segments={snake} />
        <Food position={food} />

        {gameStatus === 'idle' && (
          <div className="sg-overlay">
            <div className="sg-overlay-card">
              <p className="sg-overlay-text">
                Use the arrow keys to move the snake. Eat the food and avoid collisions.
              </p>
              <button type="button" className="sg-btn sg-btn-primary" onClick={onStart}>
                <Play size={16} />
                Start Game
              </button>
            </div>
          </div>
        )}

        {gameStatus === 'paused' && (
          <div className="sg-overlay">
            <div className="sg-overlay-card">
              <h2 className="sg-overlay-title">Game Paused</h2>
              <button type="button" className="sg-btn sg-btn-primary" onClick={onResume}>
                <Play size={16} />
                Resume
              </button>
            </div>
          </div>
        )}

        {(gameStatus === 'gameOver' || gameStatus === 'won') && (
          <GameOver
            score={score}
            bestScore={bestScore}
            isWin={gameStatus === 'won'}
            onPlayAgain={onRestart}
          />
        )}
      </div>
    </div>
  );
}

export default GameBoard;