import "./Modal.css";

export default function WinnerModal({ result, player1Symbol, gameMode, onContinue, onFinish }) {

  // Figure out what to display
  let icon, message;

  if (result === "draw") {
    icon    = "🤝";
    message = "It's a Draw!";
  } else {
    const isP1 = result === player1Symbol;
    const name = isP1 ? "Player 1" : (gameMode === "pvc" ? "Computer" : "Player 2");
    icon    = isP1 ? "🏆" : (gameMode === "pvc" ? "🤖" : "🏆");
    message = `${name} (${result}) Wins!`;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-icon">{icon}</div>
        <h2>{message}</h2>
        <div className="modal-buttons">
          <button className="modal-btn continue" onClick={onContinue}>▶ Continue</button>
          <button className="modal-btn finish"   onClick={onFinish}>⏹ Finish</button>
        </div>
      </div>
    </div>
  );
}
