function Instructions({ gameStatus }) {
  return (
    <footer className="sg-instructions">
      <div className="sg-status-line">
        {gameStatus === 'playing' && <span>Game Running — Stay sharp and plan your turns.</span>}
        {gameStatus === 'paused' && <span>Game Paused — Press Space or click Resume to continue.</span>}
        {gameStatus === 'idle' && (
          <span>Use the arrow keys to move the snake. Eat the food and avoid collisions.</span>
        )}
        {gameStatus === 'gameOver' && <span>Press Enter or click Play Again to start a new run.</span>}
        {gameStatus === 'won' && <span>You filled the entire grid. Outstanding run.</span>}
      </div>

      <div className="sg-key-hints">
        <span>
          <kbd>Arrow Keys</kbd> Move
        </span>
        <span>
          <kbd>Space</kbd> Pause / Resume
        </span>
        <span>
          <kbd>Enter</kbd> Start / Restart
        </span>
      </div>
    </footer>
  );
}

export default Instructions;