const RESULT_LABELS = {
  win: 'Win',
  lose: 'Loss',
  draw: 'Draw',
};

export default function RoundHistory({ history }) {
  return (
    <aside className="history-card" aria-label="Round History">
      <div className="history-header">
        <h2 className="history-title">Round History</h2>
        <span className="history-count">{history.length}</span>
      </div>

      {history.length === 0 ? (
        <div className="history-empty">No rounds recorded yet.</div>
      ) : (
        <div className="history-table-wrap">
          <table className="history-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>Computer</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.round}>
                  <td>{item.round}</td>
                  <td>{item.playerChoice.name}</td>
                  <td>{item.computerChoice.name}</td>
                  <td>
                    <span className={`result-badge ${item.result}`}>
                      {RESULT_LABELS[item.result]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </aside>
  );
}