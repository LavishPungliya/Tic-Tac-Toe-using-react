import "./Modal.css";

export default function SetupModal({ onConfirm }) {
  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-icon">⚙</div>
        <h2>Pick Your Side</h2>
        <p>X always goes first.</p>
        <div className="modal-buttons">
          <button className="modal-btn pick-x" onClick={() => onConfirm("X")}>
            <span className="pick-symbol">✕</span>
            Play as X
          </button>
          <button className="modal-btn pick-o" onClick={() => onConfirm("O")}>
            <span className="pick-symbol">○</span>
            Play as O
          </button>
        </div>
      </div>
    </div>
  );
}
