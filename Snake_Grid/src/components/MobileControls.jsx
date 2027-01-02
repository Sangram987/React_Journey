import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { DIRECTIONS } from '../utils/gameLogic';

function MobileControls({ onDirectionChange, disabled }) {
  return (
    <div className="sg-mobile-controls" aria-label="Touch directional controls">
      <div className="sg-dpad-row">
        <button
          type="button"
          className="sg-dpad-btn"
          onClick={() => onDirectionChange(DIRECTIONS.UP)}
          disabled={disabled}
          aria-label="Move up"
        >
          <ArrowUp size={20} />
        </button>
      </div>
      <div className="sg-dpad-row">
        <button
          type="button"
          className="sg-dpad-btn"
          onClick={() => onDirectionChange(DIRECTIONS.LEFT)}
          disabled={disabled}
          aria-label="Move left"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          type="button"
          className="sg-dpad-btn"
          onClick={() => onDirectionChange(DIRECTIONS.DOWN)}
          disabled={disabled}
          aria-label="Move down"
        >
          <ArrowDown size={20} />
        </button>
        <button
          type="button"
          className="sg-dpad-btn"
          onClick={() => onDirectionChange(DIRECTIONS.RIGHT)}
          disabled={disabled}
          aria-label="Move right"
        >
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}

export default MobileControls;