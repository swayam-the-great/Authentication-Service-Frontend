import { Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import ProtectedRoute from "./components/ProtectedRoute";

// ===================================================
// APP COMPONENT - Routes only (Router and Provider in main.jsx)
// ===================================================
function App() {
  return (
    <Routes>
      {/* Public route: Auth page (login/register) */}
      <Route path="/auth" element={<AuthPage />} />

      {/* Protected route: Home page (only accessible if logged in) */}
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />

      {/* Redirect root to home */}
      <Route path="/" element={<Navigate to="/home" replace />} />

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default App;