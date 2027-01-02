export const GRID_SIZE = 20;
export const INITIAL_SPEED = 160; // ms per tick
export const MIN_SPEED = 70;      // fastest speed cap
export const SPEED_STEP = 12;     // ms faster every 5 foods
export const FOOD_PER_LEVEL = 5;

export const DIRECTIONS = {
  UP: { x: 0, y: -1, name: 'UP' },
  DOWN: { x: 0, y: 1, name: 'DOWN' },
  LEFT: { x: -1, y: 0, name: 'LEFT' },
  RIGHT: { x: 1, y: 0, name: 'RIGHT' },
};

export const INITIAL_SNAKE = [
  { x: 10, y: 10 }, // Head
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

export const isOppositeDirection = (current, next) => {
  return current.x + next.x === 0 && current.y + next.y === 0;
};

export const getSpeedForScore = (foodEaten) => {
  const level = Math.floor(foodEaten / FOOD_PER_LEVEL) + 1;
  const speed = Math.max(MIN_SPEED, INITIAL_SPEED - (level - 1) * SPEED_STEP);
  return { level, speed };
};

export const generateRandomFood = (snake) => {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const availableCells = [];

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        availableCells.push({ x, y });
      }
    }
  }

  // Entire board is filled
  if (availableCells.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * availableCells.length);
  return availableCells[randomIndex];
};