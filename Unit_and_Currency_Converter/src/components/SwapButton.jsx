import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

export default function SwapButton({ onSwap, disabled = false }) {
  const [rotated, setRotated] = useState(false);

  const handleClick = () => {
    setRotated((prev) => !prev);
    onSwap();
  };

  return (
    <button
      type="button"
      className={`swap-btn ${rotated ? 'rotated' : ''}`}
      onClick={handleClick}
      disabled={disabled}
      title="Swap source and target"
      aria-label="Swap source and target"
    >
      <ArrowLeftRight size={18} />
    </button>
  );
}