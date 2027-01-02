let audioContext = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioContext = new AudioCtx();
    }
  }
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
};

const playTone = (frequency, duration, type = 'sine', volume = 0.08, endFreq = null) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (endFreq !== null) {
    oscillator.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
  }

  gainNode.gain.setValueAtTime(volume, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);
};

export const playEatSound = (enabled) => {
  if (!enabled) return;
  playTone(520, 0.09, 'triangle', 0.09, 780);
};

export const playGameOverSound = (enabled) => {
  if (!enabled) return;
  playTone(220, 0.25, 'sawtooth', 0.07, 90);
};

export const playClickSound = (enabled) => {
  if (!enabled) return;
  playTone(400, 0.04, 'sine', 0.05, 440);
};