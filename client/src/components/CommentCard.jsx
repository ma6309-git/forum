import React from 'react';
import { Paper, Box, Typography, Avatar, Button, Chip, IconButton } from '@mui/material';
import { stringToColor } from '../utils/colorHelper';
import { useDispatch, useSelector } from 'react-redux';
import { likeComment } from '../features/forum/forumSlice';

// אייקונים
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

const CommentCard = ({ comment, isAdmin, onToggleRelevance }) => {
  const dispatch = useDispatch();
  
  // משיכת המשתמש המחובר מה-Redux
  const { user } = useSelector((state) => state.auth);
  const userName = comment.userId?.name || "משתמש";
  
  // --- תיקון לוגיקת הצביעה ---
  // אנחנו בודקים האם ה-ID שלי נמצא בתוך מערך הלייקים של התגובה
  // משתמשים ב-String() כדי לוודא ששני הצדדים הם טקסט ולא אובייקטים
  const isLikedByMe = comment.likes?.some(likeId => 
    String(likeId) === String(user?.id || user?._id)
  );

  const handleLike = (e) => {
    e.stopPropagation(); // מונע מהלחיצה לפתוח את הדיון שוב
    dispatch(likeComment(comment._id));
  };

  return (
    <Paper 
      variant="outlined" 
      sx={{ 
        p: 2, mb: 2, borderRadius: 3, 
        border: comment.isRelevant ? '2px solid #2e7d32' : '1px solid #e0e4e8',
        bgcolor: comment.isRelevant ? '#f1f8e9' : '#fff',
        transition: 'all 0.3s ease'
      }}
    >
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Avatar sx={{ bgcolor: stringToColor(userName), width: 35, height: 35 }}>
          {userName.charAt(0)}
        </Avatar>
        
        <Box sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" fontWeight="bold">{userName}</Typography>
            
            {comment.isRelevant && (
              <Chip 
                icon={<CheckCircleIcon sx={{ color: '#2e7d32 !important' }} />} 
                label="תשובה מומלצת" 
                size="small"
                sx={{ bgcolor: '#fff', color: '#2e7d32', fontWeight: 'bold', border: '1px solid #2e7d32' }}
              />
            )}
          </Box>

          <Typography variant="body2" sx={{ color: '#454f5b', lineHeight: 1.6 }}>
            {comment.content}
          </Typography>
          
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            
            {/* מערכת לייקים משופרת */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <IconButton 
                    size="small" 
                    onClick={handleLike}
                    color={isLikedByMe ? "error" : "default"} // צובע באדום אם אמת
                >
                    {isLikedByMe ? (
                        <FavoriteIcon fontSize="small" sx={{ color: '#f44336' }} /> 
                    ) : (
                        <FavoriteBorderIcon fontSize="small" />
                    )}
                </IconButton>
                <Typography variant="caption" sx={{ fontWeight: 'bold', color: isLikedByMe ? '#f44336' : 'text.secondary' }}>
                    {comment.likes?.length || 0}
                </Typography>
            </Box>

            {/* כפתור ניהול */}
            {isAdmin && (
              <Button 
                size="small" 
                variant="outlined"
                startIcon={comment.isRelevant ? <StarIcon /> : <StarBorderIcon />}
                onClick={() => onToggleRelevance(comment._id)}
                color={comment.isRelevant ? "error" : "success"}
                sx={{ fontWeight: 'bold', borderRadius: 2, textTransform: 'none' }}
              >
                {comment.isRelevant ? "בטל סימון" : "סמן כטוב"}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default CommentCard;