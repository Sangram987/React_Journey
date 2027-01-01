import { CircleDot, FileText, Scissors } from 'lucide-react';

const ICONS = {
  rock: CircleDot,
  paper: FileText,
  scissors: Scissors,
};

export default function ChoiceButtons({
  choices,
  onSelect,
  disabled,
  selectedId,
  onNewRound,
  onReset,
  hasRoundPlayed,
}) {
  return (
    <section className="controls-panel" aria-label="Move controls">
      <div className="choices-grid">
        {choices.map((choice) => {
          const Icon = ICONS[choice.id];
          const isSelected = selectedId === choice.id;

          return (
            <button
              key={choice.id}
              type="button"
              className={`choice-btn ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelect(choice)}
              disabled={disabled}
            >
              <Icon size={20} strokeWidth={1.75} />
              <span>{choice.name}</span>
            </button>
          );
        })}
      </div>

      <div className="actions-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onNewRound}
          disabled={disabled || !hasRoundPlayed}
        >
          New Round
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onReset}
          disabled={disabled}
        >
          Reset Game
        </button>
      </div>
    </section>
  );
}