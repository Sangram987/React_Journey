import { Play, Pause, RotateCcw } from 'lucide-react';

function GameControls({ gameStatus, onStart, onPauseResume, onRestart }) {
  const isPlaying = gameStatus === 'playing';
  const isPaused = gameStatus === 'paused';
  const isIdle = gameStatus === 'idle';

  return (
    <div className="sg-controls-bar">
      {isIdle ? (
        <button type="button" className="sg-btn sg-btn-primary" onClick={onStart}>
          <Play size={16} />
          Start Game
        </button>
      ) : (
        <>
          <button
            type="button"
            className="sg-btn sg-btn-primary"
            onClick={onPauseResume}
            disabled={!isPlaying && !isPaused}
          >
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="sg-btn sg-btn-secondary" onClick={onRestart}>
            <RotateCcw size={16} />
            Restart
          </button>
        </>
      )}
    </div>
  );
}

export default GameControls;