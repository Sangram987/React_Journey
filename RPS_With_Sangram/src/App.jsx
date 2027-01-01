import { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import ScoreBoard from './components/ScoreBoard';
import GameArena from './components/GameArena';
import ChoiceButtons from './components/ChoiceButtons';
import RoundHistory from './components/RoundHistory';
import './App.css';

const CHOICES = [
  { id: 'rock', name: 'Rock' },
  { id: 'paper', name: 'Paper' },
  { id: 'scissors', name: 'Scissors' },
];

const WIN_RULES = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
};

function determineWinner(playerId, computerId) {
  if (playerId === computerId) return 'draw';
  return WIN_RULES[playerId] === computerId ? 'win' : 'lose';
}

export default function App() {
  const [playerChoice, setPlayerChoice] = useState(null);
  const [computerChoice, setComputerChoice] = useState(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [computerScore, setComputerScore] = useState(0);
  const [drawCount, setDrawCount] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [roundNumber, setRoundNumber] = useState(0);
  const [gameResult, setGameResult] = useState(null);
  const [roundHistory, setRoundHistory] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePlay = (selectedChoice) => {
    if (isPlaying) return;

    setIsPlaying(true);
    setPlayerChoice(selectedChoice);
    setComputerChoice(null);
    setGameResult(null);

    timerRef.current = setTimeout(() => {
      const randomChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];
      const result = determineWinner(selectedChoice.id, randomChoice.id);
      const nextRound = roundNumber + 1;

      setComputerChoice(randomChoice);
      setGameResult(result);
      setRoundNumber(nextRound);

      if (result === 'win') {
        setPlayerScore((prev) => prev + 1);
        setCurrentStreak((prev) => {
          const updated = prev + 1;
          setLongestStreak((best) => Math.max(best, updated));
          return updated;
        });
      } else if (result === 'lose') {
        setComputerScore((prev) => prev + 1);
        setCurrentStreak(0);
      } else {
        setDrawCount((prev) => prev + 1);
        setCurrentStreak(0);
      }

      setRoundHistory((prev) => [
        {
          round: nextRound,
          playerChoice: selectedChoice,
          computerChoice: randomChoice,
          result,
        },
        ...prev,
      ]);

      setIsPlaying(false);
    }, 650);
  };

  const handleNewRound = () => {
    if (isPlaying) return;
    setPlayerChoice(null);
    setComputerChoice(null);
    setGameResult(null);
  };

  const handleResetGame = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPlayerChoice(null);
    setComputerChoice(null);
    setPlayerScore(0);
    setComputerScore(0);
    setDrawCount(0);
    setCurrentStreak(0);
    setLongestStreak(0);
    setRoundNumber(0);
    setGameResult(null);
    setRoundHistory([]);
    setIsPlaying(false);
  };

  return (
    <div className="page">
      <Header isPlaying={isPlaying} roundNumber={roundNumber} />

      <ScoreBoard
        playerScore={playerScore}
        computerScore={computerScore}
        drawCount={drawCount}
        currentStreak={currentStreak}
        longestStreak={longestStreak}
      />

      <main className="workspace">
        <div className="game-column">
          <GameArena
            playerChoice={playerChoice}
            computerChoice={computerChoice}
            gameResult={gameResult}
            isPlaying={isPlaying}
            currentStreak={currentStreak}
          />

          <ChoiceButtons
            choices={CHOICES}
            onSelect={handlePlay}
            disabled={isPlaying}
            selectedId={playerChoice?.id}
            onNewRound={handleNewRound}
            onReset={handleResetGame}
            hasRoundPlayed={Boolean(gameResult)}
          />
        </div>

        <RoundHistory history={roundHistory} />
      </main>

      <footer className="footer">Best of luck! Have fun playing.</footer>
    </div>
  );
}