import { Box, Button, Paper, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../features/auth/authApi";

export default function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((state) => state.auth);

  // ===================================================
  // LOGOUT HANDLER
  // ===================================================
  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/auth");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg,#020617,#0f172a)",
        p: 2
      }}
    >
      <Paper
        elevation={12}
        sx={{
          width: "100%",
          maxWidth: 540,
          borderRadius: "16px",
          p: 4,
          background: "rgba(15,23,42,0.85)",
          color: "white",
          textAlign: "center"
        }}
      >
        <Typography variant="h4" fontWeight="bold" mb={1}>
          Home Page
        </Typography>

        <Typography variant="body1" sx={{ opacity: 0.85, mb: 3 }}>
          Welcome {user?.name || user?.email || "User"}, you are logged in.
        </Typography>

        <Button
          variant="contained"
          onClick={handleLogout}
          disabled={loading}
          sx={{
            borderRadius: "10px",
            background: "linear-gradient(135deg,#2563eb,#7c3aed)",
            px: 4
          }}
        >
          {loading ? "Logging out..." : "Logout"}
        </Button>
      </Paper>
    </Box>
  );
}
