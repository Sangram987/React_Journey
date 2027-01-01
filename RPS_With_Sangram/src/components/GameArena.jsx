import { CircleDot, FileText, Scissors, HelpCircle, Loader2 } from 'lucide-react';
import ResultDisplay from './ResultDisplay';

function ChoiceIcon({ choiceId, isPlaying }) {
  if (isPlaying) {
    return <Loader2 size={24} strokeWidth={1.75} />;
  }
  if (choiceId === 'rock') return <CircleDot size={26} strokeWidth={1.75} />;
  if (choiceId === 'paper') return <FileText size={26} strokeWidth={1.75} />;
  if (choiceId === 'scissors') return <Scissors size={26} strokeWidth={1.75} />;
  return <HelpCircle size={24} strokeWidth={1.75} />;
}

export default function GameArena({
  playerChoice,
  computerChoice,
  gameResult,
  isPlaying,
  currentStreak,
}) {
  const getCombatantState = (side) => {
    if (isPlaying || !gameResult) return '';
    if (gameResult === 'draw') return 'is-draw';
    if (side === 'player') {
      return gameResult === 'win' ? 'is-winner' : 'is-loser';
    }
    return gameResult === 'lose' ? 'is-winner' : 'is-loser';
  };

  return (
    <section className="arena" aria-label="Game Arena">
      <div className="arena-grid">
        <div className={`combatant ${getCombatantState('player')}`}>
          <span className="combatant-label">Player</span>
          <div
            className={`combatant-icon-box ${
              isPlaying ? 'is-pending' : playerChoice ? 'is-revealed' : ''
            }`}
          >
            <ChoiceIcon choiceId={playerChoice?.id} isPlaying={false} />
          </div>
          <span className="combatant-choice">
            {playerChoice ? playerChoice.name : 'Not selected'}
          </span>
        </div>

        <span className="vs-label" aria-hidden="true">
          VS
        </span>

        <div className={`combatant ${getCombatantState('computer')}`}>
          <span className="combatant-label">Computer</span>
          <div
            className={`combatant-icon-box ${
              isPlaying ? 'is-pending' : computerChoice ? 'is-revealed' : ''
            }`}
          >
            <ChoiceIcon choiceId={computerChoice?.id} isPlaying={isPlaying} />
          </div>
          <span className="combatant-choice">
            {isPlaying ? 'Thinking...' : computerChoice ? computerChoice.name : 'Waiting'}
          </span>
        </div>
      </div>

      <ResultDisplay
        gameResult={gameResult}
        isPlaying={isPlaying}
        playerChoice={playerChoice}
        computerChoice={computerChoice}
        currentStreak={currentStreak}
      />
    </section>
  );
}