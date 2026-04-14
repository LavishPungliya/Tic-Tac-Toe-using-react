import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { getUserHistory } from "../data/history";
import "./HistoryPage.css";

export default function HistoryPage() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("ttt_user") || "null");

  // Redirect guest
  if (user?.isGuest) {
    return (
      <div className="app-container">
        <Sidebar />
        <main className="history-main">
          <div className="history-empty">
            <div className="history-empty-icon">🔒</div>
            <h2>History Not Available</h2>
            <p>Game history is only available to logged-in users.</p>
            <button onClick={() => navigate("/game")} className="btn-back">← Back to Game</button>
          </div>
        </main>
      </div>
    );
  }

  // Load all individual games for this user
  const games = getUserHistory(user.id);  // newest first

  // Overall totals across every game ever played
  const totalGames = games.length;
  const totalWon   = games.filter(g => g.result === "won").length;
  const totalLost  = games.filter(g => g.result === "lost").length;
  const totalDraw  = games.filter(g => g.result === "draw").length;

  // Group games by sessionId to show session boundaries in the table
  // We build an array of { sessionId, games[] } in the order they appear
  const sessions = [];
  const seen = {};
  games.forEach(g => {
    if (!seen[g.sessionId]) {
      seen[g.sessionId] = { sessionId: g.sessionId, games: [] };
      sessions.push(seen[g.sessionId]);
    }
    seen[g.sessionId].games.push(g);
  });

  // Result badge config
  const RESULT_CONFIG = {
    won:  { label: "Won",  className: "badge-won"  },
    lost: { label: "Lost", className: "badge-lost" },
    draw: { label: "Draw", className: "badge-draw" },
  };

  return (
    <div className="app-container">
      <Sidebar />

      <main className="history-main">
        <div className="history-content">

          {/* Header */}
          <div className="history-header">
            <h1>📊 My Game History</h1>
            <p>Welcome back, <strong>{user.username}</strong>! Here's your full game record.</p>
          </div>

          {/* No history yet */}
          {games.length === 0 && (
            <div className="history-empty">
              <div className="history-empty-icon">🎮</div>
              <h2>No Games Yet!</h2>
              <p>Play some games and your history will appear here automatically.</p>
              <button onClick={() => navigate("/game")} className="btn-back">← Play Now</button>
            </div>
          )}

          {games.length > 0 && (
            <>
              {/* Summary totals */}
              <div className="summary-cards">
                <div className="summary-card total">
                  <div className="summary-num">{totalGames}</div>
                  <div className="summary-label">Total Games</div>
                </div>
                <div className="summary-card won">
                  <div className="summary-num">{totalWon}</div>
                  <div className="summary-label">Won</div>
                </div>
                <div className="summary-card lost">
                  <div className="summary-num">{totalLost}</div>
                  <div className="summary-label">Lost</div>
                </div>
                <div className="summary-card draw">
                  <div className="summary-num">{totalDraw}</div>
                  <div className="summary-label">Draws</div>
                </div>
              </div>

              {/* Session-grouped game history */}
              <div className="history-table-wrap">
                <h2>All Games  <span className="games-count">({totalGames} total)</span></h2>

                {sessions.map((session, si) => {
                  // Session summary: won/lost/draw within this session
                  const sWon  = session.games.filter(g => g.result === "won").length;
                  const sLost = session.games.filter(g => g.result === "lost").length;
                  const sDraw = session.games.filter(g => g.result === "draw").length;

                  return (
                    <div key={session.sessionId} className="session-block">
                      {/* Session header row */}
                      <div className="session-header">
                        <span className="session-title">Session {sessions.length - si}</span>
                        <span className="session-summary">
                          {session.games.length} games &nbsp;·&nbsp;
                          <span className="s-won">{sWon}W</span> &nbsp;
                          <span className="s-lost">{sLost}L</span> &nbsp;
                          <span className="s-draw">{sDraw}D</span>
                        </span>
                      </div>

                      {/* Table for this session's games */}
                      <table className="history-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Date & Time</th>
                            <th>Mode</th>
                            <th>Result</th>
                          </tr>
                        </thead>
                        <tbody>
                          {session.games.map((game, gi) => {
                            const cfg = RESULT_CONFIG[game.result];
                            // Game number within this session (1 = first played)
                            const gameNum = session.games.length - gi;
                            return (
                              <tr key={gi}>
                                <td className="session-num">{gameNum}</td>
                                <td className="session-date">{game.date}</td>
                                <td><span className="mode-badge">{game.mode}</span></td>
                                <td><span className={`result-badge ${cfg.className}`}>{cfg.label}</span></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
