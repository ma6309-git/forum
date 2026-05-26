import React, { useState, useEffect } from 'react';
import { 
  Container, Box, Paper, Typography, TextField, 
  Button, Avatar, CircularProgress, Alert, InputAdornment, IconButton, Divider 
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // משיכת נתונים מה-Redux
  const { loading, error, user } = useSelector((state) => state.auth);

  // אם המשתמש כבר מחובר, נעביר אותו לפורום
  useEffect(() => {
    if (user) {
      navigate('/forum');
    }
    dispatch(clearError());
  }, [user, navigate,dispatch]);

  
  const handleChange = (e) => {
     if (error) dispatch(clearError());
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser(formData));
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper 
          elevation={10} 
          sx={{ 
            p: 4, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            borderRadius: 4,
            width: '100%',
            bgcolor: '#fff'
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: 'primary.main', width: 56, height: 56, boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
            <LockOutlinedIcon fontSize="large" />
          </Avatar>
          
          <Typography component="h1" variant="h4" sx={{ mb: 1, fontWeight: '900', color: '#202124' }}>
            כניסה
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
            ברוכה הבאה לרשת החברתית הארגונית
          </Typography>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1, width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="כתובת אימייל"
              name="email"
              autoComplete="email"
              autoFocus
              value={formData.email}
              onChange={handleChange}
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
              margin="normal"
              required
              fullWidth
              name="password"
              label="סיסמה"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon color="primary" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{ 
                mt: 3, 
                mb: 2, 
                py: 1.5, 
                fontSize: '1.1rem',
                borderRadius: 3,
                fontWeight: 'bold',
                textTransform: 'none',
                boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'התחברי למערכת'}
            </Button>

            {/* כפתור הרשמה חדש */}
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="textSecondary" display="inline">
                עובדת חדשה בחברה? 
              </Typography>
              <Button 
                onClick={() => navigate('/register')} 
                sx={{ fontWeight: 'bold', textTransform: 'none', ml: 0.5 }}
              >
                הירשמי כאן
              </Button>
            </Box>

            <Divider sx={{ my: 3 }}>או</Divider>

            {/* כפתור בקשה לפתיחת קבוצה */}
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="textSecondary">
                מנהלת חברה ורוצה לפתוח קבוצה משלך?
              </Typography>
              <Button 
                fullWidth
                variant="outlined"
                onClick={() => navigate('/request-group')} 
                sx={{ 
                  mt: 1.5, 
                  fontWeight: 'bold', 
                  borderRadius: 3,
                  textTransform: 'none',
                  borderWidth: '2px',
                  '&:hover': { borderWidth: '2px' }
                }}
              >
                הגשת בקשה להקמת קבוצה
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default LoginPage;