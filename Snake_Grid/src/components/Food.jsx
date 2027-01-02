function Food({ position }) {
  if (!position) return null;

  return (
    <div
      className="sg-food"
      style={{
        gridColumnStart: position.x + 1,
        gridRowStart: position.y + 1,
      }}
      aria-label="Food"
    >
      <span className="sg-food-highlight" />
    </div>
  );
}

export default Food;