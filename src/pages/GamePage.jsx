import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar      from "../components/Sidebar";
import Board        from "../components/Board";
import SetupModal   from "../components/SetupModal";
import WinnerModal  from "../components/WinnerModal";
import { saveGame } from "../data/history";
import "./GamePage.css";

// All 8 ways to win
const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// Helper: check if a symbol has won
function checkWinner(board) {
  for (const [a, b, c] of WIN_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo: [a, b, c] };
    }
  }
  return null;
}

// ============================================================
// COMPUTER AI (simple: win > block > centre > random)
// ============================================================
function getComputerMove(board, aiSymbol, humanSymbol) {
  // 1. Can AI win?
  const winMove = findWinningMove(board, aiSymbol);
  if (winMove !== -1) return winMove;

  // 2. Block human from winning
  const blockMove = findWinningMove(board, humanSymbol);
  if (blockMove !== -1) return blockMove;

  // 3. Take center if free
  if (board[4] === "") return 4;

  // 4. Pick a random empty cell
  const empty = board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

function findWinningMove(board, symbol) {
  for (const [a, b, c] of WIN_COMBOS) {
    const vals = [board[a], board[b], board[c]];
    if (vals.filter(v => v === symbol).length === 2 && vals.includes("")) {
      return [a, b, c][vals.indexOf("")];
    }
  }
  return -1;
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function GamePage() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("ttt_user") || "null");

  // ---- GAME STATE ----
  const [gameMode,       setGameMode]       = useState(null);   // 'pvc' or 'pvp'
  const [board,          setBoard]          = useState(Array(9).fill(""));
  const [currentPlayer,  setCurrentPlayer]  = useState("X");   // whose turn: 'X' or 'O'
  const [player1Symbol,  setPlayer1Symbol]  = useState("X");   // Player 1's symbol
  const [gameActive,     setGameActive]     = useState(false);
  const [winningCells,   setWinningCells]   = useState([]);
  const [scores,         setScores]         = useState({ p1: 0, p2: 0, draw: 0 });

  // ---- MODAL STATE ----
  const [showSetup,   setShowSetup]   = useState(false);
  const [showWinner,  setShowWinner]  = useState(false);
  const [lastResult,  setLastResult]  = useState(null);   // 'X', 'O', or 'draw'

  // ---- REFS (avoid stale closure issues inside setTimeout) ----
  // We use refs so setTimeout callbacks always read the LATEST value,
  // not a snapshot that was captured when the timeout was created.
  const gameModeRef      = useRef(null);   // mirrors gameMode state
  const player1SymbolRef = useRef("X");    // mirrors player1Symbol state
  const sessionIdRef     = useRef(null);   // unique id per session (e.g. "session_1714000000")

  // ---- THINKING STATE (for computer) ----
  const [isThinking, setIsThinking] = useState(false);

  // When user clicks a game mode button in sidebar
  function handleModeSelect(mode) {
    setGameMode(mode);
    gameModeRef.current = mode;
    setShowSetup(true);
  }

  // When user picks X or O in the setup modal
  function handleConfirmSetup(chosenSymbol) {
    setPlayer1Symbol(chosenSymbol);
    player1SymbolRef.current = chosenSymbol;
    setShowSetup(false);
    // Create a new session ID so all games in this sitting share one group
    sessionIdRef.current = "session_" + Date.now();
    resetScores();
    startNewRound(chosenSymbol);
  }

  function resetScores() {
    setScores({ p1: 0, p2: 0, draw: 0 });
  }

  // ---- START A NEW ROUND ----
  // p1Symbol param avoids stale state in the first call right after setPlayer1Symbol
  function startNewRound(p1Symbol = player1SymbolRef.current) {
    setBoard(Array(9).fill(""));
    setCurrentPlayer("X");  // X always goes first
    setGameActive(true);
    setWinningCells([]);
    setShowWinner(false);
    setIsThinking(false);

    // If player chose O, computer (X) goes first
    if (gameModeRef.current === "pvc" && p1Symbol === "O") {
      setIsThinking(true);
      setTimeout(() => {
        const newBoard   = Array(9).fill("");
        const moveIndex  = getComputerMove(newBoard, "X", "O");
        const afterBoard = [...newBoard];
        afterBoard[moveIndex] = "X";
        setBoard(afterBoard);
        setCurrentPlayer("O");
        setIsThinking(false);
      }, 700);
    }
  }

  // ---- HANDLE CELL CLICK ----
  function handleCellClick(index) {
    if (!gameActive) return;
    if (board[index] !== "") return;
    if (gameModeRef.current === "pvc" && currentPlayer !== player1SymbolRef.current) return;
    if (isThinking) return;

    makeMove(index, currentPlayer);
  }

  // ---- MAKE A MOVE ----
  function makeMove(index, symbol) {
    const newBoard = [...board];
    newBoard[index] = symbol;
    setBoard(newBoard);

    // Check result after this move
    const result = checkWinner(newBoard);
    if (result) {
      setWinningCells(result.combo);
      setGameActive(false);
      setIsThinking(false);
      setTimeout(() => handleEndGame(result.winner, player1SymbolRef.current), 400);
      return;
    }

    if (!newBoard.includes("")) {
      setGameActive(false);
      setTimeout(() => handleEndGame("draw", player1SymbolRef.current), 300);
      return;
    }

    // Switch turns
    const nextPlayer = symbol === "X" ? "O" : "X";
    setCurrentPlayer(nextPlayer);

    // If PvC and now computer's turn, schedule AI move
    if (gameModeRef.current === "pvc" && nextPlayer !== player1SymbolRef.current) {
      setIsThinking(true);
      const aiSymbol    = player1SymbolRef.current === "X" ? "O" : "X";
      const humanSymbol = player1SymbolRef.current;
      setTimeout(() => {
        const moveIndex  = getComputerMove(newBoard, aiSymbol, humanSymbol);
        const afterBoard = [...newBoard];
        afterBoard[moveIndex] = aiSymbol;
        setBoard(afterBoard);

        const aiResult = checkWinner(afterBoard);
        if (aiResult) {
          setWinningCells(aiResult.combo);
          setGameActive(false);
          setIsThinking(false);
          setTimeout(() => handleEndGame(aiResult.winner, player1SymbolRef.current), 400);
          return;
        }

        if (!afterBoard.includes("")) {
          setGameActive(false);
          setIsThinking(false);
          setTimeout(() => handleEndGame("draw", player1SymbolRef.current), 300);
          return;
        }

        setCurrentPlayer(humanSymbol);
        setIsThinking(false);
      }, 550);
    }
  }

  // ---- HANDLE END OF GAME ----
  // p1Sym is passed explicitly to avoid stale closure — DO NOT read player1Symbol state here
  function handleEndGame(result, p1Sym) {
    setLastResult(result);
    setShowWinner(true);

    let outcome; // "won", "lost", or "draw" — always from Player 1's perspective

    if (result === "draw") {
      outcome = "draw";
      setScores(prev => ({ ...prev, draw: prev.draw + 1 }));
    } else {
      const isP1Win = result === p1Sym;
      outcome = isP1Win ? "won" : "lost";
      if (isP1Win) {
        setScores(prev => ({ ...prev, p1: prev.p1 + 1 }));
      } else {
        setScores(prev => ({ ...prev, p2: prev.p2 + 1 }));
      }
    }

    // ✅ Save this individual game to history RIGHT NOW (not on Finish)
    // Only save for real logged-in users, not guests
    if (!user?.isGuest && user?.id) {
      saveGame(user.id, {
        date:      new Date().toLocaleString(),
        mode:      gameModeRef.current === "pvc" ? "vs Computer" : "vs Player",
        result:    outcome,                   // "won", "lost", or "draw"
        sessionId: sessionIdRef.current,      // groups games from same sitting
      });
    }
  }

  // ---- CONTINUE (next round, swap symbols) ----
  function handleContinue() {
    const newP1Symbol = player1SymbolRef.current === "X" ? "O" : "X";
    setPlayer1Symbol(newP1Symbol);
    player1SymbolRef.current = newP1Symbol;
    startNewRound(newP1Symbol);
  }

  // ---- HOME (go back to welcome screen, clear game) ----
  // History is already saved after every individual game — nothing to save here
  function handleGoHome() {
    setGameMode(null);
    gameModeRef.current = null;
    setGameActive(false);
    setShowWinner(false);
    setShowSetup(false);
    setBoard(Array(9).fill(""));
    setScores({ p1: 0, p2: 0, draw: 0 });
    setIsThinking(false);
  }

  // ---- RESET BOARD & SCORES ----
  function handleReset() {
    resetScores();
    startNewRound(player1SymbolRef.current);
  }

  // ---- FIGURE OUT TURN LABEL ----
  const p2Symbol    = player1SymbolRef.current === "X" ? "O" : "X";
  const isP1Turn    = currentPlayer === player1SymbolRef.current;
  const turnName    = isP1Turn ? "Player 1" : (gameMode === "pvc" ? "Computer" : "Player 2");
  const isHumanTurn = gameMode === "pvp" || currentPlayer === player1SymbolRef.current;

  return (
    <div className="app-container">

      {/* Sidebar — pass handleGoHome so sidebar Home button works */}
      <Sidebar onModeSelect={handleModeSelect} activeMode={gameMode} onGoHome={handleGoHome} />

      {/* Main Content */}
      <main className="main-content">

        {/* WELCOME SCREEN (shown when no game mode selected) */}
        {!gameMode && (
          <div className="welcome-screen">
            <div className="welcome-icon">✕ ○</div>
            <h1>Welcome!</h1>
            <p>Choose a game mode to start playing.</p>
            <div className="welcome-modes">
              <div className="mode-card" onClick={() => handleModeSelect("pvc")}>
                <div className="mode-card-icon">🤖</div>
                <div className="mode-card-title">vs Computer</div>
                <div className="mode-card-desc">Test your skills against AI</div>
              </div>
              <div className="mode-card" onClick={() => handleModeSelect("pvp")}>
                <div className="mode-card-icon">👥</div>
                <div className="mode-card-title">vs Player</div>
                <div className="mode-card-desc">Play with a friend locally</div>
              </div>
            </div>
          </div>
        )}

        {/* GAME AREA (shown when game mode is selected) */}
        {gameMode && (
          <div className="game-container">

            {/* Turn Indicator */}
            <div className={`turn-indicator ${isThinking ? "thinking" : currentPlayer === "X" ? "x-turn" : "o-turn"}`}>
              {isThinking ? "Computer is thinking..." : `${turnName}'s Turn (${currentPlayer})`}
            </div>

            {/* Scoreboard */}
            <div className="scoreboard">
              <div className={`score-box ${isP1Turn && !isThinking ? "active-turn" : ""}`}>
                <div className="score-label">Player 1</div>
                <div className="score-symbol p1-sym">{player1SymbolRef.current}</div>
                <div className="score-value p1-val">{scores.p1}</div>
              </div>

              <div className="score-box draw-box">
                <div className="score-label">Draws</div>
                <div className="score-symbol draw-sym">—</div>
                <div className="score-value draw-val">{scores.draw}</div>
              </div>

              <div className={`score-box ${!isP1Turn && !isThinking ? "active-turn" : ""}`}>
                <div className="score-label">{gameMode === "pvc" ? "Computer" : "Player 2"}</div>
                <div className="score-symbol p2-sym">{p2Symbol}</div>
                <div className="score-value p2-val">{scores.p2}</div>
              </div>
            </div>

            {/* Board */}
            <Board
              board={board}
              onCellClick={handleCellClick}
              winningCells={winningCells}
              currentSymbol={currentPlayer}
              isHumanTurn={isHumanTurn && gameActive && !isThinking}
            />

            {/* Reset Button */}
            <button className="reset-btn" onClick={handleReset}>↺ Reset Board & Scores</button>
          </div>
        )}
      </main>

      {/* Modals */}
      {showSetup  && <SetupModal onConfirm={handleConfirmSetup} />}
      {showWinner && (
        <WinnerModal
          result={lastResult}
          player1Symbol={player1SymbolRef.current}
          gameMode={gameMode}
          onContinue={handleContinue}
          onFinish={handleGoHome}
        />
      )}
    </div>
  );
}
