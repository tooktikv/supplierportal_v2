interface Tile {
  label: string;
  value: string;
  /** Colours the value with the pass/fail tone. */
  tone?: boolean;
}

/** Questionnaire outcome card: pass/fail headline plus a row of value tiles. Strings must already be translated. */
export default function ResultTiles({ passed, title, tiles }: { passed: boolean; title: string; tiles: Tile[] }) {
  return (
    <div className={`quiz-tiles ${passed ? "passed" : "failed"}`} role="status">
      <div className="quiz-tiles-hero">
        <span className="quiz-tiles-icon" aria-hidden="true">{passed ? "✓" : "✕"}</span>
        <h4>{title}</h4>
      </div>
      <div className="quiz-tiles-grid">
        {tiles.map((tile) => (
          <div className={`quiz-tile ${tile.tone ? "quiz-tile-result" : ""}`} key={tile.label}>
            <small>{tile.label}</small>
            <strong>{tile.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
