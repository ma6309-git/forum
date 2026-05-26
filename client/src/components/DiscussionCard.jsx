import React from "react";
import { Paper, Box, Typography, Avatar, Chip, Button } from "@mui/material";

// ייבוא אייקונים
import ModeCommentOutlinedIcon from "@mui/icons-material/ModeCommentOutlined";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { stringToColor } from "../utils/colorHelper";

const DiscussionCard = ({ discussion, onClick }) => {
  const userName = discussion.userId?.name || "משתמש";
  const date = discussion.createdAt
    ? new Date(discussion.createdAt).toLocaleDateString("he-IL")
    : "";

  return (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={{
        p: 3,
        mb: 2,
        borderRadius: 3,
        border: "1px solid #e0e4e8", // חזרנו למסגרת רגילה ואחידה
        transition: "all 0.2s ease-in-out",
        cursor: "pointer",
        bgcolor: "#fff", // חזרנו לרקע לבן תמיד
        "&:hover": {
          borderColor: "#1976d2",
          boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
          bgcolor: "#fcfdfe",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
        {/* אוואטר רגיל ללא נקודה כחולה לידו */}
        <Avatar
          src={discussion.userId?.profilePic} // מציג תמונה אם קיימת
          sx={{
            bgcolor: stringToColor(userName),
            width: 48,
            height: 48,
            fontWeight: "bold",
          }}
        >
          {userName.charAt(0)} {/* אות ראשונה כגיבוי */}
        </Avatar>

        <Box sx={{ flexGrow: 1 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: "700", // עובי כתב רגיל וקבוע
                color: "#212b36",
                lineHeight: 1.2,
                textAlign: "right",
              }}
            >
              {discussion.title}
            </Typography>
          </Box>

          <Typography
            variant="body2"
            sx={{
              color: "#637381",
              mb: 2,
              textAlign: "right",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {discussion.content}
          </Typography>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexDirection: "row-reverse",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexDirection: "row-reverse",
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontWeight: "bold", color: "#454f5b" }}
              >
                {userName}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  flexDirection: "row-reverse",
                }}
              >
                <AccessTimeIcon sx={{ fontSize: 14, color: "#919eab" }} />
                <Typography variant="caption" color="textSecondary">
                  {date}
                </Typography>
              </Box>

              {discussion.hasRelevantComment && (
                <Chip
                  size="small"
                  icon={
                    <CheckCircleIcon
                      style={{ color: "#2e7d32", fontSize: 16 }}
                    />
                  }
                  label="יש פתרון"
                  sx={{
                    bgcolor: "#edf7ed",
                    color: "#1e4620",
                    fontWeight: "bold",
                    height: 24,
                    flexDirection: "row-reverse",
                  }}
                />
              )}
            </Box>

            <Button
              size="small"
              startIcon={<ModeCommentOutlinedIcon />}
              sx={{
                borderRadius: 2,
                fontWeight: "bold",
                textTransform: "none",
                color: "#1976d2",
              }}
            >
              צפה בדיון
            </Button>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default DiscussionCard;
