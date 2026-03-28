import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Divider,
  Checkbox,
  FormControlLabel,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";

import GoogleIcon from "@mui/icons-material/Google";
import GitHubIcon from "@mui/icons-material/GitHub";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { clearError } from "../features/auth/authSlice";
import { loginUser, registerUser } from "../features/auth/authApi";

export default function AuthPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, accessToken, user } = useSelector((state) => state.auth);

  const [isLogin, setIsLogin] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [toast, setToast] = useState({
    open: false,
    severity: "success",
    message: "",
  });

  // ===================================================
  // OAUTH URL HELPERS
  // ===================================================
  const authServerUrl = import.meta.env.VITE_AUTH_SERVER_URL || "http://localhost:8081";

  const openOAuth = (provider) => {
    const redirectUri = `${window.location.origin}/auth`;
    const oauthUrl = `${authServerUrl}/oauth2/authorization/${provider}?redirect_uri=${encodeURIComponent(redirectUri)}&t=${Date.now()}`;
    window.location.assign(oauthUrl);
  };

  // ===================================================
  // REDIRECT WHEN AUTHENTICATED
  // ===================================================
  useEffect(() => {
    if (accessToken) {
      navigate("/home", { replace: true });
    }
  }, [accessToken, navigate]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Keep auth form clean while switching between login/register.
  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      password: "",
    });
  };

  // ===================================================
  // AUTH SUBMIT HANDLER
  // Uses Redux thunks for login/register requests.
  // ===================================================
  const handleSubmit = async () => {
    dispatch(clearError());

    if (!form.email || !form.password || (!isLogin && !form.name)) {
      setToast({
        open: true,
        severity: "warning",
        message: "Please fill all required fields.",
      });
      return;
    }

    const payload = isLogin
      ? { email: form.email, password: form.password }
      : { name: form.name, email: form.email, password: form.password, enable: true };

    const action = isLogin ? loginUser : registerUser;
    const result = await dispatch(action(payload));

    if (action.fulfilled.match(result)) {
      // Login success: route to home and show toast.
      if (isLogin) {
        setToast({
          open: true,
          severity: "success",
          message: "Login successful.",
        });
        resetForm();
        navigate("/home", { replace: true });
      } else {
        // Register success: switch to login flow.
        setToast({
          open: true,
          severity: "success",
          message: "Registration successful. Please sign in.",
        });
        resetForm();
        setIsLogin(true);
      }
    } else {
      setToast({
        open: true,
        severity: "error",
        message: result.payload || "Authentication failed.",
      });
    }
  };

  // ===================================================
  // THEME COLORS
  // ===================================================

  const theme = darkMode
    ? {
        pageBg: "#020617",
        rightBg: "linear-gradient(135deg,#020617,#0f172a)",
        cardBg: "rgba(15,23,42,0.75)",
        inputBg: "#020617",
        border: "#1e293b",
        text: "white",
        label: "#94a3b8",
        divider: "#1e293b",
      }
    : {
        pageBg: "#f8fafc",
        rightBg: "linear-gradient(135deg,#f8fafc,#e2e8f0)",
        cardBg: "rgba(255,255,255,0.85)",
        inputBg: "#ffffff",
        border: "#cbd5e1",
        text: "#0f172a",
        label: "#64748b",
        divider: "#cbd5e1",
      };

  // ===================================================
  // INPUT STYLE
  // ===================================================

  const inputStyle = {
    mb: 2,

    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      background: theme.inputBg,

      "& fieldset": {
        borderColor: theme.border,
      },

      "&:hover fieldset": {
        borderColor: "#3b82f6",
      },

      "&.Mui-focused fieldset": {
        borderColor: "#2563eb",
      },
    },

    input: {
      color: theme.text,
      padding: "14px",
      WebkitTextFillColor: theme.text,
    },

    label: {
      color: theme.label,
    },

    "& input:-webkit-autofill": {
      WebkitBoxShadow: `0 0 0 100px ${theme.inputBg} inset`,
      WebkitTextFillColor: theme.text,
      caretColor: theme.text,
      borderRadius: "12px",
      transition: "background-color 5000s ease-in-out 0s",
    },
  };

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "Inter",
        background: theme.pageBg,
      }}
    >

      {/* THEME TOGGLE BUTTON */}

      <IconButton
        onClick={() => setDarkMode(!darkMode)}
        sx={{
          position: "absolute",
          top: 20,
          right: 20,
          background: darkMode ? "#ffffff" : "#161e31",
        }}
      >
        {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
      </IconButton>

      {/* LEFT IMAGE */}

      <Box
        sx={{
          flex: 1,
          backgroundImage:
            "url(https://images.unsplash.com/photo-1575936123452-b67c3203c357)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "relative",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
          }}
        />

        <Box
          sx={{
            position: "absolute",
            bottom: 80,
            left: 60,
            color: "white",
          }}
        >
          <Typography variant="h3" fontWeight="bold">
            Owl Social
          </Typography>

          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Connect • Share • Discover
          </Typography>
        </Box>
      </Box>

      {/* RIGHT SIDE */}

      <Box
        sx={{
          width: 500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: theme.rightBg,
        }}
      >
        <Paper
          elevation={12}
          sx={{
            width: "85%",
            padding: 5,
            borderRadius: "18px",
            background: theme.cardBg,
            backdropFilter: "blur(16px)",
            color: theme.text,
          }}
        >
          <Typography variant="h4" mb={3} fontWeight="bold">
            {isLogin ? "Welcome Back" : "Create Account"}
          </Typography>

          {!isLogin && (
            <TextField
              label="Full Name"
              name="name"
              value={form.name}
              fullWidth
              onChange={handleChange}
              autoComplete="off"
              sx={inputStyle}
            />
          )}

          <TextField
            label="Email Address"
            name="email"
            value={form.email}
            fullWidth
            onChange={handleChange}
            autoComplete={isLogin ? "email" : "off"}
            sx={inputStyle}
          />

          <TextField
            label="Password"
            name="password"
            type="password"
            value={form.password}
            fullWidth
            onChange={handleChange}
            autoComplete={isLogin ? "current-password" : "new-password"}
            sx={inputStyle}
          />

          {isLogin && (
            <FormControlLabel
              control={
                <Checkbox
                  sx={{
                    color: "#3b82f6",
                    "&.Mui-checked": { color: "#2563eb" },
                  }}
                />
              }
              label="Remember me"
            />
          )}

          <Button
            variant="contained"
            fullWidth
            onClick={handleSubmit}
            disabled={loading}
            sx={{
              mt: 2,
              padding: "12px",
              borderRadius: "12px",
              background: "linear-gradient(135deg,#2563eb,#7c3aed)",
              fontWeight: "bold",
              fontSize: "15px",
              "&:hover": {
                transform: "translateY(-2px)",
              },
            }}
          >
            {loading ? "Please wait..." : isLogin ? "Sign in" : "Sign up"}
          </Button>

          <Typography align="center" sx={{ mt: 3, color: theme.label }}>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
          </Typography>

          <Button
            fullWidth
            onClick={() => {
              dispatch(clearError());
              resetForm();
              setIsLogin(!isLogin);
            }}
            sx={{ color: "#60a5fa" }}
          >
            {isLogin ? "Create Account" : "Login"}
          </Button>

          <Divider
            sx={{
              my: 3,
              borderColor: theme.divider,
              color: theme.label,
            }}
          >
            OR
          </Divider>

          <Button
            startIcon={<GoogleIcon />}
            variant="outlined"
            fullWidth
            onClick={() => openOAuth("google")}
            sx={{
              color: theme.text,
              borderColor: theme.border,
              mb: 1,
              borderRadius: "10px",
              padding: "10px",
            }}
          >
            Continue with Google
          </Button>

          <Button
            startIcon={<GitHubIcon />}
            variant="outlined"
            fullWidth
            onClick={() => openOAuth("github")}
            sx={{
              color: theme.text,
              borderColor: theme.border,
              borderRadius: "10px",
              padding: "10px",
            }}
          >
            Continue with Github
          </Button>
        </Paper>
      </Box>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}