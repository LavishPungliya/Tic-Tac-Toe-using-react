import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { findUser } from "../data/users";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();

  // Form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");

  // Called when user clicks "Login"
  function handleLogin(e) {
    e.preventDefault();
    setError("");

    const user = findUser(username.trim(), password);
    if (!user) {
      setError("Wrong username or password. Try again!");
      return;
    }

    // Save logged-in user to localStorage
    localStorage.setItem("ttt_user", JSON.stringify(user));

    // Go to game page
    navigate("/game");
  }

  // Called when user clicks "Play as Guest"
  function handleGuest() {
    const guestUser = { id: "guest", username: "Guest", isGuest: true };
    localStorage.setItem("ttt_user", JSON.stringify(guestUser));
    navigate("/game");
  }

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Logo / Title */}
        <div className="login-logo">✕ ○</div>
        <h1 className="login-title">Tic Tac Toe</h1>
        <p className="login-subtitle">Login to track your game history</p>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Show error message if login fails */}
          {error && <p className="error-msg">⚠ {error}</p>}

          <button type="submit" className="btn-login">Login</button>
        </form>

        {/* Divider */}
        <div className="divider">
          <span>or</span>
        </div>

        {/* Guest button */}
        <button onClick={handleGuest} className="btn-guest">
          👤 Play as Guest
        </button>

        {/* Hint about test accounts */}
        <div className="login-hint">
          <p>Test accounts: <strong>Lavish / Lavish@1</strong></p>
        </div>

      </div>
    </div>
  );
}
