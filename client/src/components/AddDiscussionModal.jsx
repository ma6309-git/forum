import React, { useState } from 'react';
import { 
    Dialog, DialogTitle, DialogContent, DialogActions, 
    TextField, Button, Box, Typography, IconButton 
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import { useDispatch } from 'react-redux';
import { createDiscussion } from '../features/forum/forumSlice';

const AddDiscussionModal = ({ open, handleClose, categoryId, categoryName,  onSuccess}) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const dispatch = useDispatch();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) return;

        // שליחת השאלה החדשה לשרת דרך Redux
        dispatch(createDiscussion({ 
            title, 
            content, 
            categoryId 
        }));
        if (onSuccess) onSuccess(); 

        // איפוס השדות וסגירה
        setTitle('');
        setContent('');
        handleClose();
    };

    return (
        <Dialog 
            open={open} 
            onClose={handleClose} 
            fullWidth 
            maxWidth="sm"
            PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
        >
            <DialogTitle sx={{ m: 0, p: 2, fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight="bold">שאלה חדשה ב"{categoryName}"</Typography>
                <IconButton onClick={handleClose} size="small">
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <Box component="form" onSubmit={handleSubmit}>
                <DialogContent dividers>
                    <TextField
                        fullWidth
                        label="כותרת קצרה וקולעת"
                        required
                        variant="outlined"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        sx={{ mb: 3 }}
                        placeholder="למשל: המלצה על רופא שיניים באזור"
                    />
                    <TextField
                        fullWidth
                        label="פירוט השאלה"
                        required
                        multiline
                        rows={8}
                        variant="outlined"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="כאן כדאי לפרט כמה שיותר כדי שאנשים יוכלו לעזור..."
                    />
                </DialogContent>
                
                <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
                    <Button onClick={handleClose} color="inherit" sx={{ fontWeight: 'bold' }}>
                        ביטול
                    </Button>
                    <Button 
                        type="submit" 
                        variant="contained" 
                        disabled={!title.trim() || !content.trim()}
                        endIcon={<SendIcon sx={{ transform: 'rotate(180deg)' }} />} // היפוך ל-RTL
                        sx={{ 
                            px: 4, 
                            borderRadius: 2, 
                            fontWeight: 'bold',
                            boxShadow: '0 4px 10px rgba(25, 118, 210, 0.3)'
                        }}
                    >
                        פרסם שאלה
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
};

export default AddDiscussionModal;