// =============================================
// HISTORY HELPERS
// We save every completed game to localStorage
// so history persists across browser visits.
// =============================================

const HISTORY_KEY = "ttt_history";

// Load ALL history from storage
// Returns: { "user_1": [...games], "user_2": [...] }
export function loadAllHistory() {
  const raw = localStorage.getItem(HISTORY_KEY);
  return raw ? JSON.parse(raw) : {};
}

// Get history for ONE specific user
export function getUserHistory(userId) {
  const all = loadAllHistory();
  return all[userId] || [];
}

// Save ONE completed game for a user immediately after it ends.
// game = { date, mode, result, sessionId }
// result is "won", "lost", or "draw" — always from Player 1's perspective
export function saveGame(userId, game) {
  const all = loadAllHistory();
  if (!all[userId]) all[userId] = [];
  all[userId].unshift(game); // newest first
  localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
}
