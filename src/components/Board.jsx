import "./Board.css";

// WIN_COMBOS: all 8 ways to win tic tac toe
const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // columns
  [0,4,8],[2,4,6]          // diagonals
];

export default function Board({ board, onCellClick, winningCells, currentSymbol, isHumanTurn }) {
  return (
    <div className="game-board">
      {board.map((value, index) => {
        const isWinning = winningCells.includes(index);
        const isTaken   = value !== "";

        return (
          <div
            key={index}
            className={`cell ${isTaken ? "taken" : ""} ${isWinning ? "winning" : ""}`}
            style={{ color: value === "X" ? "#2c3e50" : "#e74c3c" }}
            // Show hover preview only when it's human's turn and cell is empty
            data-hover={!isTaken && isHumanTurn ? currentSymbol : ""}
            onClick={() => onCellClick(index)}
          >
            {value}
          </div>
        );
      })}
    </div>
  );
}
