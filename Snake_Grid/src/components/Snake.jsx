function Snake({ segments }) {
  return (
    <>
      {segments.map((segment, index) => {
        const isHead = index === 0;
        return (
          <div
            key={`${index}-${segment.x}-${segment.y}`}
            className={`sg-snake-segment ${isHead ? 'sg-snake-head' : 'sg-snake-body'}`}
            style={{
              gridColumnStart: segment.x + 1,
              gridRowStart: segment.y + 1,
            }}
            aria-hidden="true"
          />
        );
      })}
    </>
  );
}

export default Snake;