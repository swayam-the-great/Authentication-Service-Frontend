import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

// ===================================================
// PROTECTED ROUTE COMPONENT
// ===================================================
// This component checks if user is authenticated
// If yes, it renders the requested page
// If no, it redirects to auth page
// ===================================================
export default function ProtectedRoute({ children }) {
  const { accessToken } = useSelector((state) => state.auth);

  // If no access token, redirect to auth
  if (!accessToken) {
    return <Navigate to="/auth" replace />;
  }

  // If authenticated, render the page
  return children;
}
