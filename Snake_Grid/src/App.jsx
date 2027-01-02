import { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import ScoreBoard from './components/ScoreBoard';
import GameBoard from './components/GameBoard';
import GameControls from './components/GameControls';
import MobileControls from './components/MobileControls';
import Instructions from './components/Instructions';
import {
  GRID_SIZE,
  DIRECTIONS,
  INITIAL_SNAKE,
  INITIAL_SPEED,
  isOppositeDirection,
  getSpeedForScore,
  generateRandomFood,
} from './utils/gameLogic';
import { playEatSound, playGameOverSound, playClickSound } from './utils/sound';
import './App.css';

const STORAGE_KEY = 'snake_grid_best_score';

const getInitialBestScore = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
  } catch {
    return 0;
  }
};

function App() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => generateRandomFood(INITIAL_SNAKE));
  const [direction, setDirection] = useState(DIRECTIONS.RIGHT);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(getInitialBestScore);
  const [gameStatus, setGameStatus] = useState('idle'); // idle | playing | paused | gameOver | won
  const [gameSpeed, setGameSpeed] = useState(INITIAL_SPEED);
  const [level, setLevel] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [foodPulse, setFoodPulse] = useState(false);

  // Refs to keep values fresh inside interval & prevent multiple direction changes per tick
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const currentDirectionRef = useRef(direction);
  const nextDirectionRef = useRef(direction);
  const hasChangedDirThisTickRef = useRef(false);
  const scoreRef = useRef(score);
  const bestScoreRef = useRef(bestScore);
  const gameStatusRef = useRef(gameStatus);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    snakeRef.current = snake;
  }, [snake]);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const updateBestScore = useCallback((newScore) => {
    if (newScore > bestScoreRef.current) {
      bestScoreRef.current = newScore;
      setBestScore(newScore);
      try {
        localStorage.setItem(STORAGE_KEY, String(newScore));
      } catch {
        // Ignore storage errors (e.g., private browsing)
      }
    }
  }, []);

  const resetAndStartGame = useCallback(() => {
    const freshSnake = INITIAL_SNAKE.map((seg) => ({ ...seg }));
    const freshFood = generateRandomFood(freshSnake);

    snakeRef.current = freshSnake;
    foodRef.current = freshFood;
    currentDirectionRef.current = DIRECTIONS.RIGHT;
    nextDirectionRef.current = DIRECTIONS.RIGHT;
    hasChangedDirThisTickRef.current = false;
    scoreRef.current = 0;

    setSnake(freshSnake);
    setFood(freshFood);
    setDirection(DIRECTIONS.RIGHT);
    setScore(0);
    setLevel(1);
    setGameSpeed(INITIAL_SPEED);
    setFoodPulse(false);
    setGameStatus('playing');
    playClickSound(soundEnabledRef.current);
  }, []);

  const togglePause = useCallback(() => {
    if (gameStatusRef.current === 'playing') {
      setGameStatus('paused');
      playClickSound(soundEnabledRef.current);
    } else if (gameStatusRef.current === 'paused') {
      setGameStatus('playing');
      playClickSound(soundEnabledRef.current);
    }
  }, []);

  const queueDirectionChange = useCallback((newDir) => {
    if (gameStatusRef.current !== 'playing') return;
    if (hasChangedDirThisTickRef.current) return;

    const current = currentDirectionRef.current;
    if (isOppositeDirection(current, newDir)) return;
    if (current.name === newDir.name) return;

    nextDirectionRef.current = newDir;
    hasChangedDirThisTickRef.current = true;
    setDirection(newDir);
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playClickSound(true);
      return next;
    });
  }, []);

  // Main game loop
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const intervalId = setInterval(() => {
      const activeDirection = nextDirectionRef.current;
      currentDirectionRef.current = activeDirection;
      hasChangedDirThisTickRef.current = false;

      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      const newHead = {
        x: head.x + activeDirection.x,
        y: head.y + activeDirection.y,
      };

      // Wall collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        updateBestScore(scoreRef.current);
        playGameOverSound(soundEnabledRef.current);
        setGameStatus('gameOver');
        return;
      }

      const currentFood = foodRef.current;
      const isEating =
        currentFood && newHead.x === currentFood.x && newHead.y === currentFood.y;

      // Self collision (tail moves out of the way if not eating)
      const bodyToCheck = isEating ? currentSnake : currentSnake.slice(0, -1);
      const hitSelf = bodyToCheck.some(
        (segment) => segment.x === newHead.x && segment.y === newHead.y
      );

      if (hitSelf) {
        updateBestScore(scoreRef.current);
        playGameOverSound(soundEnabledRef.current);
        setGameStatus('gameOver');
        return;
      }

      const nextSnake = [newHead, ...currentSnake];
      if (!isEating) {
        nextSnake.pop();
      }

      snakeRef.current = nextSnake;
      setSnake(nextSnake);

      if (isEating) {
        const nextScore = scoreRef.current + 1;
        scoreRef.current = nextScore;
        setScore(nextScore);
        updateBestScore(nextScore);
        playEatSound(soundEnabledRef.current);

        setFoodPulse(true);
        setTimeout(() => setFoodPulse(false), 180);

        const { level: nextLevel, speed: nextSpeed } = getSpeedForScore(nextScore);
        setLevel(nextLevel);
        setGameSpeed(nextSpeed);

        const nextFood = generateRandomFood(nextSnake);
        if (!nextFood) {
          foodRef.current = null;
          setFood(null);
          setGameStatus('won');
        } else {
          foodRef.current = nextFood;
          setFood(nextFood);
        }
      }
    }, gameSpeed);

    return () => clearInterval(intervalId);
  }, [gameStatus, gameSpeed, updateBestScore]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event) => {
      const { key } = event;

      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(key)
      ) {
        event.preventDefault();
      }

      if (key === 'Enter') {
        if (
          gameStatusRef.current === 'idle' ||
          gameStatusRef.current === 'gameOver' ||
          gameStatusRef.current === 'won'
        ) {
          resetAndStartGame();
        }
        return;
      }

      if (key === ' ' || key === 'Spacebar') {
        togglePause();
        return;
      }

      switch (key) {
        case 'ArrowUp':
          queueDirectionChange(DIRECTIONS.UP);
          break;
        case 'ArrowDown':
          queueDirectionChange(DIRECTIONS.DOWN);
          break;
        case 'ArrowLeft':
          queueDirectionChange(DIRECTIONS.LEFT);
          break;
        case 'ArrowRight':
          queueDirectionChange(DIRECTIONS.RIGHT);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [queueDirectionChange, resetAndStartGame, togglePause]);

  return (
    <div className="sg-app">
      <main className="sg-container">
        <Header
          gameStatus={gameStatus}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
        />

        <ScoreBoard
          score={score}
          bestScore={bestScore}
          snakeLength={snake.length}
          level={level}
        />

        <GameBoard
          snake={snake}
          food={food}
          gameStatus={gameStatus}
          score={score}
          bestScore={bestScore}
          foodPulse={foodPulse}
          onStart={resetAndStartGame}
          onResume={togglePause}
          onRestart={resetAndStartGame}
        />

        <GameControls
          gameStatus={gameStatus}
          onStart={resetAndStartGame}
          onPauseResume={togglePause}
          onRestart={resetAndStartGame}
        />

        <MobileControls
          onDirectionChange={queueDirectionChange}
          disabled={gameStatus !== 'playing'}
        />

        <Instructions gameStatus={gameStatus} />
      </main>
    </div>
  );
}

export default App;