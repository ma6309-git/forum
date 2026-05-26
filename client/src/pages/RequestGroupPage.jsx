import React, { useState } from 'react';
import { 
  Container, Paper, Typography, TextField, Button, Box, 
  Alert, InputAdornment, Fade, CircularProgress 
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BusinessIcon from '@mui/icons-material/Business';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import MessageIcon from '@mui/icons-material/Message';
import SendIcon from '@mui/icons-material/Send';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const RequestGroupPage = () => {
    const [formData, setFormData] = useState({ 
        managerName: '', companyName: '', email: '', phone: '', message: '' 
    });
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', msg: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/groups/request-group', formData);
            setStatus({ type: 'success', msg: res.data.msg });
            setTimeout(() => navigate('/login'), 5000);
        } catch (err) {
            setStatus({ type: 'error', msg: 'אופס! משהו השתבש. נסה שוב מאוחר יותר.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
            <Button 
                startIcon={<ArrowBackIcon />} 
                onClick={() => navigate('/login')} 
                sx={{ mb: 2, color: 'text.secondary', textTransform: 'none' }}
            >
                חזרה למסך הכניסה
            </Button>

            <Fade in={true} timeout={800}>
                <Paper elevation={10} sx={{ p: 5, borderRadius: 4 }}>
                    <Box sx={{ textAlign: 'center', mb: 4 }}>
                        <Typography variant="h4" fontWeight="800" color="primary" gutterBottom>
                            הקמת רשת ארגונית
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            מלאו את הפרטים ונחזור אליכם בהקדם
                        </Typography>
                    </Box>

                    {status.msg && <Alert severity={status.type} sx={{ mb: 3 }}>{status.msg}</Alert>}

                    {status.type !== 'success' && (
                        <Box component="form" onSubmit={handleSubmit}>
                            <TextField
                                fullWidth margin="normal" label="שם המנהל" name="managerName" required
                                value={formData.managerName} onChange={handleChange}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PersonIcon color="primary" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                fullWidth margin="normal" label="שם החברה" name="companyName" required
                                value={formData.companyName} onChange={handleChange}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <BusinessIcon color="primary" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                fullWidth margin="normal" label="אימייל עסקי" name="email" type="email" required
                                value={formData.email} onChange={handleChange}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <EmailIcon color="primary" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                fullWidth margin="normal" label="טלפון" name="phone" required
                                value={formData.phone} onChange={handleChange}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PhoneIcon color="primary" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                fullWidth margin="normal" label="הערות" name="message" multiline rows={3}
                                value={formData.message} onChange={handleChange}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                                                <MessageIcon color="primary" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />

                            <Button 
                                fullWidth variant="contained" type="submit" disabled={loading}
                                endIcon={!loading && <SendIcon />}
                                sx={{ 
                                    mt: 4, py: 1.5, fontSize: '1.1rem', fontWeight: 'bold', borderRadius: 3,
                                    background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)'
                                }}
                            >
                                {loading ? <CircularProgress size={26} color="inherit" /> : 'שלח בקשת הצטרפות'}
                            </Button>
                        </Box>
                    )}
                </Paper>
            </Fade>
        </Container>
    );
};

export default RequestGroupPage;