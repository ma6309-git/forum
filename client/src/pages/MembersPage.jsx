import React, { useEffect, useState } from "react";
import {
  Container,
  Paper,
  Typography,
  Avatar,
  Box,
  Chip,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Stack,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { fetchMembers } from "../features/auth/authSlice";
import { stringToColor } from "../utils/colorHelper";

// אייקונים
import EmailIcon from "@mui/icons-material/Email";
import PeopleIcon from "@mui/icons-material/People";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

// ייבוא רכיב ההתראות (לצורך העתקת מייל)
import AlertMessage from "../components/AlertMessage";

const MembersPage = () => {
  const dispatch = useDispatch();
  const { members, loading, user } = useSelector((state) => state.auth);
  const [snackbar, setSnackbar] = useState({
    open: false,
    msg: "",
    severity: "success",
  });

  useEffect(() => {
    dispatch(fetchMembers());
  }, [dispatch]);

  // הפונקציה שפותחת חלונית מייל קטנה (Popup) במקום טאב חדש
  const openEmailPopup = (email) => {
    const width = 600;
    const height = 650;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;

    // פתיחת חלון חדש עם הגדרות גודל (זה מה שהופך אותו ל"חלונית")
    window.open(
      `mailto:${email}`,
      "emailWindow",
      `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
    );
  };

  const copyEmail = (email) => {
    navigator.clipboard.writeText(email);
    setSnackbar({
      open: true,
      msg: "כתובת המייל הועתקה!",
      severity: "success",
    });
  };

  // מיון חברי הקבוצה לפי א'-ב'
  const sortedMembers = [...members].sort((a, b) =>
    a.name.localeCompare(b.name, "he"),
  );

  if (loading && members.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 5, pb: 10 }}>
      {/* כותרת הדף */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
        <PeopleIcon color="primary" sx={{ fontSize: 40 }} />
        <Box>
          <Typography variant="h4" fontWeight="900">
            חברי הקבוצה
          </Typography>
          <Typography color="textSecondary">
            רשימת העובדים בפורום ({members.length} חברים)
          </Typography>
        </Box>
      </Box>

      {/* רשימת החברים במבנה מלבני צר */}
      <Stack spacing={1.5}>
        {sortedMembers.map((member) => {
          const isMe = member.email === user?.email;

          return (
            <Paper
              key={member._id}
              elevation={0}
              sx={{
                display: "flex",
                alignItems: "center",
                p: 1.5,
                px: 3,
                borderRadius: 3,
                border: "1px solid #e0e4e8",
                transition: "all 0.2s",
                "&:hover": {
                  borderColor: "#1976d2",
                  bgcolor: "#fcfdfe",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
                },
              }}
            >
              {/* עיגול פרופיל */}
              <Avatar
                src={member.profilePic} // הקו הקריטי - מציג את התמונה החדשה
                sx={{
                  bgcolor: stringToColor(member.name),
                  width: 50,
                  height: 50,
                  fontWeight: "bold",
                  marginLeft: "25px !important",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                }}
              >
                {member.name.charAt(0)}
              </Avatar>

              {/* שם המשתמש */}
              <Typography
                variant="body1"
                fontWeight="bold"
                sx={{ minWidth: "160px", margin: "10px" }}
              >
                {member.name} {isMe && "(את/ה)"}
              </Typography>

              {/* תפקיד */}
              <Box sx={{ minWidth: "120px", mr: 1 }}>
                {member.role === "admin" ? (
                  <Chip
                    label="מנהל/ת"
                    size="small"
                    color="primary"
                    sx={{ fontWeight: "bold" }}
                  />
                ) : (
                  <Chip label="חבר קבוצה" size="small" variant="outlined" />
                )}
              </Box>

              {/* אימייל */}
              <Typography
                variant="body2"
                color="textSecondary"
                sx={{
                  flexGrow: 1,
                  mr: 2,
                  display: { xs: "none", md: "block" },
                }}
              >
                {member.email}
              </Typography>

              {/* כפתורי פעולה */}
              <Stack direction="row" spacing={1}>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<EmailIcon />}
                  onClick={() => openEmailPopup(member.email)} // שימוש בפונקציית ה-Popup
                  sx={{
                    textTransform: "none",
                    borderRadius: 2,
                    fontWeight: "bold",
                    boxShadow: "none",
                  }}
                >
                  אימייל
                </Button>

                <Tooltip title="העתק כתובת">
                  <IconButton
                    size="small"
                    onClick={() => copyEmail(member.email)}
                    sx={{ border: "1px solid #e0e4e8", borderRadius: 2 }}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Paper>
          );
        })}
      </Stack>

      <AlertMessage
        open={snackbar.open}
        message={snackbar.msg}
        severity={snackbar.severity}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
      />
    </Container>
  );
};

export default MembersPage;
