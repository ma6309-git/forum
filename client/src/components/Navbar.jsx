import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  IconButton,
  Divider,
  Tooltip,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

// ייבוא אייקונים - וודאי ש-PeopleIcon נמצא כאן עכשיו
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import LogoutIcon from "@mui/icons-material/Logout";
import ForumIcon from "@mui/icons-material/Forum";
import PeopleIcon from "@mui/icons-material/People"; // השורה שהייתה חסרה!

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [groupBrand, setGroupBrand] = useState(null);

  useEffect(() => {
    const fetchBrand = async () => {
      try {
        const res = await api.get("/groups/me");
        setGroupBrand(res.data);
      } catch (err) {
        console.error("שגיאה במשיכת פרטי מותג", err);
      }
    };
    if (user) fetchBrand();
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  if (!user) return null;

  return (
    <AppBar
      position="sticky"
      sx={{
        bgcolor: "#ffffff",
        color: "#333",
        borderBottom: "2px solid #1976d2",
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
      }}
      elevation={0}
    >
      <Toolbar sx={{ justifyContent: "space-between" }}>
        {/* צד ימין (RTL) - לוגו וניווט */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {groupBrand?.logo ? (
            <Box
              component="img"
              src={groupBrand.logo}
              alt="Logo"
              sx={{
                height: 40,
                maxWidth: 150,
                objectFit: "contain",
                cursor: "pointer",
                ml: 1,
              }}
              onClick={() => navigate("/forum")}
            />
          ) : (
            <Box
              sx={{ display: "flex", alignItems: "center", cursor: "pointer" }}
              onClick={() => navigate("/forum")}
            >
              <ForumIcon color="primary" sx={{ ml: 1 }} />
              <Typography variant="h5" fontWeight="900" color="primary">
                {groupBrand?.name || "FORUM PRO"}
              </Typography>
            </Box>
          )}

          <Divider
            orientation="vertical"
            flexItem
            sx={{ mx: 2, height: "30px", alignSelf: "center" }}
          />

          {/* כפתור חברי הקבוצה */}
          <Button
            startIcon={<PeopleIcon />}
            onClick={() => navigate("/members")}
            sx={{ color: "#555", fontWeight: 600, textTransform: "none" }}
          >
            חברי הקבוצה
          </Button>

          <Button
            onClick={() => navigate("/forum")}
            sx={{ color: "#555", fontWeight: 600, textTransform: "none" }}
          >
            הפורום שלי
          </Button>
        </Box>

        {/* צד שמאל (RTL) - פעולות ופרופיל */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {user.role === "admin" && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<AdminPanelSettingsIcon />}
              onClick={() => navigate("/admin")}
              sx={{
                fontWeight: "bold",
                borderRadius: "10px",
                textTransform: "none",
              }}
            >
              פאנל ניהול
            </Button>
          )}

          <Divider
            orientation="vertical"
            flexItem
            sx={{ height: "30px", alignSelf: "center", mx: 1 }}
          />

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Typography variant="body2" fontWeight="700">
              {user.name}
            </Typography>
            <Tooltip title="הפרופיל שלי">
              <Avatar
                // אם יש תמונת פרופיל ב-user - היא תוצג. אם לא - יוצג הרקע הכחול עם האות
                src={user?.profilePic}
                onClick={() => navigate("/profile")} // מעבר לדף הפרופיל בלחיצה
                sx={{
                  bgcolor: "#1976d2",
                  cursor: "pointer",
                  width: 38,
                  height: 38,
                  transition: "transform 0.2s",
                  "&:hover": { transform: "scale(1.1)" }, // אפקט קטן כשעומדים על זה
                }}
              >
                {/* זה ה-Fallback: אם אין תמונה, תוצג האות הראשונה */}
                {user?.name ? user.name[0].toUpperCase() : "U"}
              </Avatar>
            </Tooltip>
          </Box>

          <Tooltip title="התנתק">
            <IconButton onClick={handleLogout} color="error">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
