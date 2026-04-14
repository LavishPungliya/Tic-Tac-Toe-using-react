import { useNavigate, useLocation } from "react-router-dom";
import "./Sidebar.css";

// onGoHome  — called when Home is clicked on the game page (resets game without navigating)
// onModeSelect — called when a game mode is picked
// activeMode   — which mode is currently active ('pvc', 'pvp', or null)
export default function Sidebar({ onModeSelect, activeMode, onGoHome }) {
  const navigate = useNavigate();
  const location = useLocation();

  const user    = JSON.parse(localStorage.getItem("ttt_user") || "null");
  const isGuest = user?.isGuest;
  const onGamePage    = location.pathname === "/game";
  const onHistoryPage = location.pathname === "/history";

  function handleLogout() {
    localStorage.removeItem("ttt_user");
    navigate("/login");
  }

  // Home click: if on game page, reset game state (don't navigate).
  // If on history page, navigate to /game.
  function handleHome() {
    if (onGamePage && onGoHome) {
      onGoHome();
    } else {
      navigate("/game");
    }
  }

  return (
    <nav className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">✕ ○</div>
        <h2>Tic Tac Toe</h2>
      </div>

      {/* User info */}
      <div className="sidebar-user">
        <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
        <div className="user-info">
          <span className="user-name">{user?.username}</span>
          <span className="user-badge">{isGuest ? "Guest" : "Member"}</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="nav-links">

        {/* HOME button — always visible */}
        <p className="nav-section-label">Navigate</p>
        <button
          className={`nav-btn ${onGamePage && !activeMode ? "active" : ""}`}
          onClick={handleHome}
        >
          <span className="nav-icon">⌂</span> Home
        </button>

        {/* Game modes — only on game page */}
        {onGamePage && (
          <>
            <p className="nav-section-label">Game Mode</p>
            <button
              className={`nav-btn ${activeMode === "pvc" ? "active" : ""}`}
              onClick={() => onModeSelect("pvc")}
            >
              <span className="nav-icon">🤖</span> vs Computer
            </button>
            <button
              className={`nav-btn ${activeMode === "pvp" ? "active" : ""}`}
              onClick={() => onModeSelect("pvp")}
            >
              <span className="nav-icon">👥</span> vs Player
            </button>
          </>
        )}

        {/* History — only for real (non-guest) users */}
        {!isGuest && (
          <>
            <p className="nav-section-label">Account</p>
            <button
              className={`nav-btn ${onHistoryPage ? "active" : ""}`}
              onClick={() => navigate("/history")}
            >
              <span className="nav-icon">📊</span> My History
            </button>
          </>
        )}
      </div>

      {/* Logout */}
      <div className="sidebar-footer">
        <button className="btn-logout" onClick={handleLogout}>
          ⬅ Logout
        </button>
      </div>

    </nav>
  );
}
