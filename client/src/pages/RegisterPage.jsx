import React, { useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Box, Alert, InputAdornment, CircularProgress } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import KeyIcon from '@mui/icons-material/Key';

const RegisterPage = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', accessCode: '' });
    const { loading, error } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault(); // מונע רענון דף
        console.log("כפתור הרשמה נלחץ! הנתונים:", formData);
        
        dispatch(registerUser(formData)).then((res) => {
            console.log("תוצאה מה-Redux:", res);
            if (!res.error) {
                console.log("הרשמה הצליחה! עובר לפורום...");
                navigate('/forum');
            }
        });
    };

    return (
        <Container maxWidth="xs" sx={{ mt: 8, mb: 4 }}>
            <Paper elevation={10} sx={{ p: 4, borderRadius: 4 }}>
                <Typography variant="h4" fontWeight="900" align="center" color="primary" gutterBottom>
                    הרשמה לעובדת
                </Typography>
                <Typography variant="body2" align="center" sx={{ mb: 3 }} color="textSecondary">
                    הצטרפי לפורום הארגוני של החברה שלך
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

                {/* שימי לב: שימוש ב-form אמיתי מאפשר בדיקת אימייל אוטומטית של הדפדפן */}
                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth margin="normal" label="שם מלא" name="name" required
                        value={formData.name} onChange={handleChange}
                        slotProps={{ input: { startAdornment: <InputAdornment position="start"><PersonIcon color="primary"/></InputAdornment> } }}
                    />
                    
                    <TextField
                        fullWidth margin="normal" label="אימייל" name="email" type="email" required
                        value={formData.email} onChange={handleChange}
                        slotProps={{ input: { startAdornment: <InputAdornment position="start"><EmailIcon color="primary"/></InputAdornment> } }}
                    />
                    
                    <TextField
                        fullWidth margin="normal" label="בחרי סיסמה" name="password" type="password" required
                        value={formData.password} onChange={handleChange}
                        slotProps={{ input: { startAdornment: <InputAdornment position="start"><LockIcon color="primary"/></InputAdornment> } }}
                    />
                    
                    <TextField
                        fullWidth margin="normal" label="קוד גישה של החברה" name="accessCode" required
                        value={formData.accessCode} onChange={handleChange}
                        slotProps={{ input: { startAdornment: <InputAdornment position="start"><KeyIcon color="secondary"/></InputAdornment> } }}
                    />

                    <Button 
                        fullWidth 
                        variant="contained" 
                        type="submit" // קריטי שיהיה submit
                        disabled={loading}
                        sx={{ mt: 3, py: 1.5, fontWeight: 'bold', borderRadius: 3, fontSize: '1.1rem' }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'הרשמי והיכנסי'}
                    </Button>
                </form>

                <Box sx={{ mt: 3, textAlign: 'center' }}>
                    <Button onClick={() => navigate('/login')} sx={{ textTransform: 'none', color: 'text.secondary' }}>
                        כבר יש לך חשבון? התחברי כאן
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
};

export default RegisterPage;