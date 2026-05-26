import React, { useState } from 'react';
import { Box, TextField, Button, Avatar, Paper } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useDispatch, useSelector } from 'react-redux';
import { createComment } from '../features/forum/forumSlice';
import { stringToColor } from '../utils/colorHelper';

const CommentForm = ({ discussionId }) => {
    const [content, setContent] = useState('');
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        dispatch(createComment({ content, discussionId }));
        setContent(''); // ניקוי התיבה אחרי שליחה
    };

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 4, border: '1px solid #e0e4e8', mt: 4, bgcolor: '#fff' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <Avatar sx={{ bgcolor: stringToColor(user?.name || 'U') }}>
                    {user?.name?.charAt(0)}
                </Avatar>
                
                <Box component="form" onSubmit={handleSubmit} sx={{ flexGrow: 1 }}>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder="כתבי את התגובה שלך כאן..."
                        variant="outlined"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button 
                            type="submit" 
                            variant="contained" 
                            endIcon={<SendIcon sx={{ transform: 'rotate(180deg)' }} />} // היפוך אייקון ל-RTL
                            disabled={!content.trim()}
                            sx={{ borderRadius: 10, px: 4, fontWeight: 'bold' }}
                        >
                            שלחי תגובה
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Paper>
    );
};

export default CommentForm;