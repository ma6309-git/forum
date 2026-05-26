import React, { useEffect } from "react";
import {
  Container,
  Box,
  Typography,
  Paper,
  Divider,
  CircularProgress,
  Button,
  Avatar,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

// ייבוא קומפוננטות
import CommentCard from "../components/CommentCard";
import CommentForm from "../components/CommentForm";

// ייבוא פונקציות עזר ולוגיקה - כולם בשורה אחת כדי למנוע כפילויות!
import { stringToColor } from "../utils/colorHelper";
import {
  fetchComments,
  toggleCommentRelevance,
  markAsRead,
} from "../features/forum/forumSlice";

const DiscussionPage = () => {
  const { id } = useParams(); // מזהה הדיון מהכתובת
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { discussions, comments, loading } = useSelector(
    (state) => state.forum,
  );
  const { user } = useSelector((state) => state.auth);

  // מציאת השאלה מתוך הרשימה ב-Redux
  const discussion = discussions.find((d) => d._id === id);

  useEffect(() => {
    if (id) {
      dispatch(fetchComments(id));
      dispatch(markAsRead(id)); // סימון כנקרא ברגע שנכנסים
    }
  }, [dispatch, id]);

  const handleToggleRelevance = (commentId) => {
    dispatch(toggleCommentRelevance(commentId));
  };

  if (!discussion)
    return (
      <Box sx={{ p: 10, textAlign: "center" }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>טוען את הדיון...</Typography>
      </Box>
    );

  return (
    <Box sx={{ bgcolor: "#f4f6f8", minHeight: "100vh", pb: 10 }}>
      <Container maxWidth="md" sx={{ pt: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mb: 2, fontWeight: "bold" }}
        >
          חזרה לפורום
        </Button>

        {/* השאלה המקורית */}
        <Paper
          elevation={0}
          sx={{ p: 4, borderRadius: 4, mb: 4, border: "1px solid #e0e4e8" }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
            <Avatar
              src={discussion.userId?.profilePic}
              sx={{
                bgcolor: stringToColor(discussion.userId?.name || "U"),
                width: 50,
                height: 50,
              }}
            >
              {discussion.userId?.name?.charAt(0)}
            </Avatar>
            <Box>
              <Typography
                variant="h4"
                fontWeight="800"
                sx={{ color: "#212b36" }}
              >
                {discussion.title}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                פורסם על ידי {discussion.userId?.name || "משתמש"}
              </Typography>
            </Box>
          </Box>
          <Divider sx={{ mb: 3 }} />
          <Typography
            variant="body1"
            sx={{ whiteSpace: "pre-wrap", color: "#454f5b", lineHeight: 1.8 }}
          >
            {discussion.content}
          </Typography>
        </Paper>

        {/* אזור התגובות */}
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, px: 1 }}>
          תגובות הקהילה ({comments.length})
        </Typography>

        {loading ? (
          <Box sx={{ textAlign: "center", mt: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          comments.map((comment) => (
            <CommentCard
              key={comment._id}
              comment={comment}
              isAdmin={user?.role === "admin"}
              onToggleRelevance={handleToggleRelevance}
            />
          ))
        )}

        {comments.length === 0 && !loading && (
          <Paper
            variant="outlined"
            sx={{
              p: 5,
              textAlign: "center",
              borderRadius: 3,
              bgcolor: "transparent",
            }}
          >
            <Typography color="textSecondary">
              עוד אין תגובות לדיון זה. תהיו הראשונים להגיב!
            </Typography>
          </Paper>
        )}

        {/* טופס הוספת תגובה */}
        <Divider sx={{ my: 4 }} />
        <Typography variant="h6" fontWeight="bold">
          הוסיפי תגובה
        </Typography>
        <CommentForm discussionId={id} />
      </Container>
    </Box>
  );
};

export default DiscussionPage;
