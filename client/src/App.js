import React, { useLayoutEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

// ייבוא דפים (Pages)
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage"; // הנה הייבוא שהיה חסר!
import RequestGroupPage from "./pages/RequestGroupPage";
import ForumPage from "./pages/ForumPage";
import DiscussionPage from "./pages/DiscussionPage";
import AdminDashboard from "./pages/AdminDashboard";
import MembersPage from "./pages/MembersPage";
import ProfilePage from './pages/ProfilePage';

// ייבוא קומפוננטות (Components)
import Navbar from "./components/Navbar.jsx";

// ייבוא לוגיקה (Redux)
import { loadUser } from "./features/auth/authSlice";

// ייבוא עיצוב ו-MUI (RTL Support)
import { CssBaseline, ThemeProvider, createTheme, Box } from "@mui/material";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import { prefixer } from "stylis";
import rtlPlugin from "stylis-plugin-rtl";

// 1. הגדרת מנוע RTL עבור MUI
const cacheRtl = createCache({
  key: "muirtl",
  stylisPlugins: [prefixer, rtlPlugin],
});

// 2. הגדרת ערכת נושא (Theme)
const theme = createTheme({
  direction: "rtl",
  palette: {
    primary: { main: "#1976d2" },
    secondary: { main: "#ff9800" },
    background: { default: "#f4f6f8" },
  },
  typography: {
    fontFamily: "Assistant, Roboto, Arial, sans-serif",
  },
});

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // 3. אימות המשתמש בכל פעם שהאתר נטען מחדש
  useLayoutEffect(() => {
    document.body.setAttribute("dir", "rtl");
    const token = sessionStorage.getItem("token");
    if (token) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  return (
    <CacheProvider value={cacheRtl}>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        {/* ה-Navbar מופיע בכל דף אם המשתמש מחובר */}
        <Navbar />

        <Box sx={{ minHeight: "calc(100vh - 64px)" }}>
          <Routes>
            {/* דפים ציבוריים */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/request-group" element={<RequestGroupPage />} />

            {/* דפים מוגנים - גישה רק למשתמשות מחוברות */}
            <Route
              path="/forum"
              element={user ? <ForumPage /> : <Navigate to="/login" />}
            />
            <Route
              path="/members"
              element={user ? <MembersPage /> : <Navigate to="/login" />}
            />
<Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/login" />} />
            <Route
              path="/discussion/:id"
              element={user ? <DiscussionPage /> : <Navigate to="/login" />}
            />

            {/* דף ניהול - גישה רק לאדמינים */}
            <Route
              path="/admin"
              element={
                user?.role === "admin" ? (
                  <AdminDashboard />
                ) : (
                  <Navigate to="/forum" />
                )
              }
            />

            {/* ברירת מחדל - הפניה ללוגין */}
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </Box>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;
