import React, { useState, useEffect } from 'react';
import { 
    Container, Grid, Paper, Box, Typography, Avatar, Button, 
    TextField, CircularProgress, Card, CardContent, Divider, IconButton 
} from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import CommentIcon from '@mui/icons-material/Comment';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../features/auth/authSlice';
import api from '../services/api';
import { stringToColor } from '../utils/colorHelper';

const ProfilePage = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({ name: user?.name, phone: user?.phone || '', bio: user?.bio || '' });
    const [stats, setStats] = useState({ questionsCount: 0, commentsCount: 0, totalLikesReceived: 0 });
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(user?.profilePic || '');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchStats = async () => {
            const res = await api.get('/auth/stats');
            setStats(res.data);
        };
        fetchStats();
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSave = async () => {
        setLoading(true);
        const data = new FormData();
        data.append('name', formData.name);
        data.append('phone', formData.phone);
        data.append('bio', formData.bio);
        if (selectedFile) data.append('profilePic', selectedFile);

        await dispatch(updateProfile(data));
        setLoading(false);
        alert("הפרופיל עודכן!");
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 5, pb: 10 }}>
            <Grid container spacing={4}>
                {/* צד ימין - תמונה וסטטיסטיקה */}
                <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 4, border: '1px solid #e0e4e8' }}>
                        <Box sx={{ position: 'relative', display: 'inline-block' }}>
                            <Avatar 
                                src={preview} 
                                sx={{ width: 150, height: 150, mx: 'auto', mb: 2, fontSize: '3rem', bgcolor: stringToColor(user.name) }}
                            >
                                {user.name.charAt(0)}
                            </Avatar>
                            <IconButton 
                                component="label" 
                                sx={{ position: 'absolute', bottom: 20, right: 10, bgcolor: '#fff', boxShadow: 2, '&:hover': { bgcolor: '#f0f0f0' } }}
                            >
                                <PhotoCameraIcon color="primary" />
                                <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                            </IconButton>
                        </Box>
                        <Typography variant="h5" fontWeight="bold">{user.name}</Typography>
                        <Typography color="textSecondary" gutterBottom>{user.email}</Typography>
                        
                        <Divider sx={{ my: 3 }} />
                        
                        <Grid container spacing={2}>
                            <Grid item xs={4}>
                                <Typography variant="h6" fontWeight="bold">{stats.questionsCount}</Typography>
                                <Typography variant="caption" color="textSecondary">שאלות</Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="h6" fontWeight="bold">{stats.commentsCount}</Typography>
                                <Typography variant="caption" color="textSecondary">תגובות</Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="h6" fontWeight="bold" color="error">{stats.totalLikesReceived}</Typography>
                                <Typography variant="caption" color="textSecondary">לייקים</Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* צד שמאל - טופס עריכה */}
                <Grid item xs={12} md={8}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #e0e4e8' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>עריכת פרטים אישיים</Typography>
                        <Box sx={{ mt: 3 }}>
                            <TextField 
                                fullWidth label="שם מלא" margin="normal" 
                                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} 
                            />
                            <TextField 
                                fullWidth label="מספר טלפון" margin="normal" 
                                value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                            />
                            <TextField 
                                fullWidth label="קצת עליך (Bio)" multiline rows={4} margin="normal" 
                                value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} 
                                placeholder="ספרי על התפקיד שלך בחברה או תחומי עניין..."
                            />
                            <Button 
                                variant="contained" 
                                size="large" 
                                onClick={handleSave} 
                                disabled={loading}
                                sx={{ mt: 4, px: 6, borderRadius: 2, fontWeight: 'bold' }}
                            >
                                {loading ? <CircularProgress size={24} /> : "שמור שינויים"}
                            </Button>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};

export default ProfilePage;