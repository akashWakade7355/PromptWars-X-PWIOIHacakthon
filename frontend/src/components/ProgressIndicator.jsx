export default function ProgressIndicator({
  turns = 0,
  maxTurns = 3,
  hints = 0,
  maxHints = 2,
}) {
  return (
    <div className="progress-bar-row" aria-label="Session progress">
      <span className="counter-pill" aria-label={`Turn counter: ${turns} of ${maxTurns}`}>
        Turns:{' '}
        <span className="counter-value">
          {turns}/{maxTurns}
        </span>
      </span>
      <span className="counter-pill" aria-label={`Hint counter: ${hints} of ${maxHints}`}>
        Hints:{' '}
        <span className="counter-value">
          {hints}/{maxHints}
        </span>
      </span>
    </div>
  );
}
