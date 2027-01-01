import { useEffect, useState } from "react";
import "./index.css";

const HUMAN = "X";
const AI = "O";
const AI_THINK_DELAY_MS = 450;

// All 8 possible winning combinations on a 3x3 board
const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Evaluates the board and returns { winner, line } or null
function evaluateBoard(board) {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  return null;
}

function getAvailableMoves(board) {
  return board.reduce((moves, cell, index) => {
    if (cell === null) moves.push(index);
    return moves;
  }, []);
}

function getRandomMove(board) {
  const available = getAvailableMoves(board);
  if (available.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * available.length);
  return available[randomIndex];
}

// Minimax with depth weighting so AI prefers faster wins and slower losses
function minimax(board, depth, isMaximizing) {
  const outcome = evaluateBoard(board);
  if (outcome?.winner === AI) return 10 - depth;
  if (outcome?.winner === HUMAN) return depth - 10;

  const available = getAvailableMoves(board);
  if (available.length === 0) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (const index of available) {
      board[index] = AI;
      const score = minimax(board, depth + 1, false);
      board[index] = null;
      if (score > bestScore) bestScore = score;
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (const index of available) {
    board[index] = HUMAN;
    const score = minimax(board, depth + 1, true);
    board[index] = null;
    if (score < bestScore) bestScore = score;
  }
  return bestScore;
}

function getBestMove(board) {
  const available = getAvailableMoves(board);
  if (available.length === 0) return null;

  // Center is a strong opening when the board is completely empty
  if (available.length === 9) return 4;

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const index of available) {
    board[index] = AI;
    const score = minimax(board, 0, false);
    board[index] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function getMediumMove(board) {
  const available = getAvailableMoves(board);
  if (available.length === 0) return null;

  // 1. Take an immediate winning move if available
  for (const index of available) {
    const testBoard = [...board];
    testBoard[index] = AI;
    if (evaluateBoard(testBoard)?.winner === AI) return index;
  }

  // 2. Block an immediate human winning move
  for (const index of available) {
    const testBoard = [...board];
    testBoard[index] = HUMAN;
    if (evaluateBoard(testBoard)?.winner === HUMAN) return index;
  }

  // 3. Mix strategic (Minimax) and random moves for balanced challenge
  if (Math.random() < 0.55) {
    return getBestMove([...board]);
  }
  return getRandomMove(board);
}

function chooseAiMove(board, difficulty) {
  if (difficulty === "easy") return getRandomMove(board);
  if (difficulty === "medium") return getMediumMove(board);
  return getBestMove([...board]);
}

export default function App() {
  const [board, setBoard] = useState(() => Array(9).fill(null));
  const [currentTurn, setCurrentTurn] = useState(HUMAN);
  const [difficulty, setDifficulty] = useState("hard");
  const [scores, setScores] = useState({ player: 0, ai: 0, draws: 0 });
  const [roundFinished, setRoundFinished] = useState(false);

  const outcome = evaluateBoard(board);
  const winner = outcome ? outcome.winner : null;
  const winningLine = outcome ? outcome.line : [];
  const isBoardFull = board.every((cell) => cell !== null);
  const isDraw = !winner && isBoardFull;
  const isGameOver = Boolean(winner) || isDraw;
  const isAiThinking = !isGameOver && currentTurn === AI;

  // Automatically execute the computer's move after a short delay
  useEffect(() => {
    if (!isAiThinking) return;

    const timerId = setTimeout(() => {
      const aiMove = chooseAiMove([...board], difficulty);
      if (aiMove === null || board[aiMove] !== null) return;

      const nextBoard = board.map((cell, idx) => (idx === aiMove ? AI : cell));
      setBoard(nextBoard);

      const nextOutcome = evaluateBoard(nextBoard);
      if (nextOutcome) {
        setRoundFinished(true);
        if (nextOutcome.winner === AI) {
          setScores((prev) => ({ ...prev, ai: prev.ai + 1 }));
        }
        return;
      }

      if (nextBoard.every((cell) => cell !== null)) {
        setRoundFinished(true);
        setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
        return;
      }

      setCurrentTurn(HUMAN);
    }, AI_THINK_DELAY_MS);

    return () => clearTimeout(timerId);
  }, [board, currentTurn, difficulty, isAiThinking]);

  function handleCellClick(index) {
    // Enforce single-player AI rules: human can only play X on their own turn
    if (isGameOver || isAiThinking || currentTurn !== HUMAN || board[index] !== null) {
      return;
    }

    const nextBoard = board.map((cell, idx) => (idx === index ? HUMAN : cell));
    setBoard(nextBoard);

    const nextOutcome = evaluateBoard(nextBoard);
    if (nextOutcome) {
      setRoundFinished(true);
      if (nextOutcome.winner === HUMAN) {
        setScores((prev) => ({ ...prev, player: prev.player + 1 }));
      }
      return;
    }

    if (nextBoard.every((cell) => cell !== null)) {
      setRoundFinished(true);
      setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
      return;
    }

    setCurrentTurn(AI);
  }

  function startFreshRound() {
    setBoard(Array(9).fill(null));
    setCurrentTurn(HUMAN);
    setRoundFinished(false);
  }

  function handleDifficultyChange(nextLevel) {
    if (nextLevel === difficulty) return;
    setDifficulty(nextLevel);
    startFreshRound();
  }

  function handleResetScore() {
    setScores({ player: 0, ai: 0, draws: 0 });
    startFreshRound();
  }

  const statusText = winner === HUMAN
    ? "Victory! You (X) defeated the AI."
    : winner === AI
      ? "Computer AI (O) wins this round!"
      : isDraw
        ? "It's a draw! Well played."
        : isAiThinking
          ? `Computer AI (O) is thinking (${difficulty})...`
          : "Your turn — Place X on any open square.";

  const statusVariant = winner === HUMAN
    ? "status--win"
    : winner === AI
      ? "status--lose"
      : isDraw
        ? "status--draw"
        : isAiThinking
          ? "status--thinking"
          : "status--turn";

  return (
    <div className="ttt-page">
      <main className="ttt-container">
        <header className="ttt-header">
          <h1 className="ttt-title">Tic-Tac-Toe</h1>
          <p className="ttt-subtitle">Human (X) vs. Minimax AI (O)</p>
        </header>

        <section className="scoreboard" aria-label="Scoreboard">
          <div className={`score-card score-card--player ${currentTurn === HUMAN && !isGameOver ? "is-active" : ""}`}>
            <span className="score-label">You (X)</span>
            <strong className="score-value">{scores.player}</strong>
          </div>
          <div className="score-card score-card--draw">
            <span className="score-label">Draws</span>
            <strong className="score-value">{scores.draws}</strong>
          </div>
          <div className={`score-card score-card--ai ${isAiThinking ? "is-active" : ""}`}>
            <span className="score-label">AI (O)</span>
            <strong className="score-value">{scores.ai}</strong>
          </div>
        </section>

        <section className="difficulty-bar" aria-label="Difficulty Levels">
          <span className="difficulty-label">Difficulty</span>
          <div className="difficulty-pills" role="group">
            {["easy", "medium", "hard"].map((level) => (
              <button
                key={level}
                type="button"
                className={`difficulty-btn ${difficulty === level ? "is-selected" : ""}`}
                onClick={() => handleDifficultyChange(level)}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <div className={`status-banner ${statusVariant}`} role="status" aria-live="polite">
          {isAiThinking && <span className="thinking-dot" aria-hidden="true" />}
          <span>{statusText}</span>
        </div>

        <section
          className={`board-card ${isAiThinking ? "is-locked" : ""}`}
          aria-label="Game Board"
        >
          <div className="board-grid" role="grid">
            {board.map((cell, index) => {
              const isWinningCell = winningLine.includes(index);
              const isDisabled = cell !== null || isGameOver || isAiThinking;
              const cellClasses = [
                "cell-btn",
                cell === HUMAN ? "cell--x" : "",
                cell === AI ? "cell--o" : "",
                isWinningCell ? "cell--winner" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={index}
                  type="button"
                  className={cellClasses}
                  onClick={() => handleCellClick(index)}
                  disabled={isDisabled}
                  aria-label={`Square ${index + 1}${cell ? `, ${cell}` : ", empty"}`}
                >
                  {cell && <span className="mark-pop">{cell}</span>}
                </button>
              );
            })}
          </div>
        </section>

        <section className="actions-bar" aria-label="Game Controls">
          <button
            type="button"
            className="btn btn--primary"
            onClick={startFreshRound}
          >
            {roundFinished ? "New Game" : "Restart Game"}
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleResetScore}
          >
            Reset Score
          </button>
        </section>

        <footer className="ttt-footer">
          Strategy tip: Control the center and corners to test the AI.
        </footer>
      </main>
    </div>
  );
}