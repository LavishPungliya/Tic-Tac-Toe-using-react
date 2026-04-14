import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import GamePage from "./pages/GamePage";
import HistoryPage from "./pages/HistoryPage";

// This component checks if user is logged in before showing a page
// If not logged in, it sends them back to login page
function ProtectedRoute({ children }) {
  const user = JSON.parse(localStorage.getItem("ttt_user") || "null");
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login page - anyone can see this */}
        <Route path="/login" element={<LoginPage />} />

        {/* Game page - must be logged in (or guest) */}
        <Route
          path="/game"
          element={
            <ProtectedRoute>
              <GamePage />
            </ProtectedRoute>
          }
        />

        {/* History page - must be logged in (or guest) */}
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />

        {/* Default: redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
