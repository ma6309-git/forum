import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Grid, Paper, Box, Button, 
  List, ListItem, ListItemText, IconButton, TextField, Divider, Chip, CircularProgress, Badge, Tooltip, Avatar 
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import { fetchReports, resolveReport, deleteCategory } from '../features/forum/forumSlice';

// ייבוא אייקונים
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SaveIcon from '@mui/icons-material/Save';
import PeopleIcon from '@mui/icons-material/People';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate';
import CheckIcon from '@mui/icons-material/Check';

const AdminDashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { reports } = useSelector((state) => state.forum);
    
    const [groupData, setGroupData] = useState({ name: '', logo: '', accessCode: '', allowedEmails: [] });
    const [newEmail, setNewEmail] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, [dispatch]);

    const loadDashboardData = async () => {
        try {
            const res = await api.get('/groups/me');
            setGroupData(res.data);
            setPreview(res.data.logo);
            dispatch(fetchReports());
            setLoading(false);
        } catch (err) {
            console.error("שגיאה בטעינת נתונים");
            setLoading(false);
        }
    };

    // --- לוגיקת מיתוג (לוגו ושם) ---
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleUpdateBrand = async () => {
        try {
            const formData = new FormData();
            formData.append('name', groupData.name);
            if (selectedFile) {
                formData.append('logo', selectedFile);
            } else {
                formData.append('logo', groupData.logo);
            }

            const res = await api.put('/admin/group-brand', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setGroupData(res.data);
            alert("המיתוג עודכן בהצלחה!");
            window.location.reload(); 
        } catch (err) { alert("שגיאה בעדכון המיתוג"); }
    };

    // --- לוגיקת מיילים מורשים ---
    const handleAddEmail = async () => {
        if (!newEmail.includes('@')) return alert("מייל לא תקין");
        try {
            const updatedEmails = [...groupData.allowedEmails, newEmail];
            const res = await api.put('/admin/update-emails', { emails: updatedEmails });
            setGroupData(res.data);
            setNewEmail('');
        } catch (err) { alert("שגיאה בהוספת מייל"); }
    };

    const handleRemoveEmail = async (emailToDelete) => {
        if (emailToDelete === user.email) return;
        if (!window.confirm(`להסיר את ${emailToDelete}?`)) return;
        try {
            const updatedEmails = groupData.allowedEmails.filter(e => e !== emailToDelete);
            const res = await api.put('/admin/update-emails', { emails: updatedEmails });
            setGroupData(res.data);
        } catch (err) { alert("שגיאה במחיקה"); }
    };

    // --- לוגיקת דיווחים ---
    const handleDeleteFromReport = (catId, reportId) => {
        if (!catId) return dispatch(resolveReport(reportId));
        if (window.confirm("מחיקת הנושא תמחק את כל הדיונים בתוכו. להמשיך?")) {
            dispatch(deleteCategory(catId));
            dispatch(resolveReport(reportId));
        }
    };

    const copyCode = () => {
        navigator.clipboard.writeText(groupData.accessCode);
        alert("קוד הגישה הועתק!");
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="lg" sx={{ mt: 5, pb: 10 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 5 }}>
                <AdminPanelSettingsIcon color="primary" sx={{ fontSize: 50 }} />
                <Box>
                    <Typography variant="h3" fontWeight="900">ניהול מערכת</Typography>
                    <Typography variant="h6" color="textSecondary">{groupData.name}</Typography>
                </Box>
            </Box>

            <Grid container spacing={4}>
                {/* 1. מיתוג ולוגו */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #e0e4e8', height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>מיתוג החברה</Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 2, gap: 2 }}>
                            <Avatar src={preview} variant="rounded" sx={{ width: 100, height: 100, border: '1px solid #eee' }}>לוגו</Avatar>
                            <Button component="label" variant="outlined" startIcon={<CloudUploadIcon />} sx={{ borderRadius: 2 }}>
                                העלה מהמחשב
                                <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                            </Button>
                        </Box>
                        <TextField fullWidth label="שם החברה" margin="normal" value={groupData.name} onChange={(e) => setGroupData({...groupData, name: e.target.value})} />
                        <Button fullWidth variant="contained" startIcon={<SaveIcon />} onClick={handleUpdateBrand} sx={{ mt: 2, fontWeight: 'bold' }}>שמור מיתוג</Button>
                    </Paper>
                </Grid>

                {/* 2. קוד גישה */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, bgcolor: '#f8f9fa', border: '1px dashed #cbd5e0', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Typography color="textSecondary" variant="subtitle2">קוד גישה (Access Code)</Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 2 }}>
                            <Typography variant="h2" fontWeight="900" color="primary" sx={{ letterSpacing: 8 }}>{groupData.accessCode}</Typography>
                            <IconButton onClick={copyCode} color="primary"><ContentCopyIcon /></IconButton>
                        </Box>
                    </Paper>
                </Grid>

                {/* 3. ניהול מיילים */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #e0e4e8', height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PeopleIcon color="primary" /> ניהול הרשאות כניסה
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, my: 3 }}>
                            <TextField fullWidth size="small" placeholder="הוסיפי מייל של עובד..." value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
                            <Button variant="contained" onClick={handleAddEmail}>הוסף</Button>
                        </Box>
                        <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                            {groupData.allowedEmails.map((email) => (
                                <ListItem key={email} secondaryAction={
                                    email !== user.email && <IconButton edge="end" color="error" onClick={() => handleRemoveEmail(email)}><DeleteIcon /></IconButton>
                                } sx={{ mb: 1, bgcolor: email === user.email ? '#e8f0fe' : '#f8f9fa', borderRadius: 2 }}>
                                    <ListItemText primary={email} primaryTypographyProps={{ fontWeight: email === user.email ? 'bold' : 'normal' }} />
                                    {email === user.email && <Chip label="את/ה" size="small" color="primary" sx={{ ml: 1 }} />}
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </Grid>

                {/* 4. מרכז דיווחים */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #e0e4e8', height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Badge badgeContent={reports.length} color="error"><AssignmentLateIcon color="primary" /></Badge>
                            דיווחים ובקשות מחיקה
                        </Typography>
                        {reports.length === 0 ? (
                            <Box sx={{ mt: 4, p: 3, textAlign: 'center', bgcolor: '#f1f8e9', borderRadius: 3 }}><Typography color="success.main" fontWeight="bold">הפורום נקי מדיווחים!</Typography></Box>
                        ) : (
                            <List>
                                {reports.map((report) => (
                                    <Paper key={report._id} variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 3 }}>
                                        <Typography variant="subtitle2" fontWeight="bold" color="error">מחיקת: {report.categoryId?.name || "נושא שנמחק"}</Typography>
                                        <Typography variant="body2" sx={{ my: 1 }}>{report.reason}</Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                            <Tooltip title="בטל דיווח"><IconButton color="success" onClick={() => dispatch(resolveReport(report._id))}><CheckIcon /></IconButton></Tooltip>
                                            <Button size="small" variant="contained" color="error" onClick={() => handleDeleteFromReport(report.categoryId?._id, report._id)}>אשר מחיקה</Button>
                                        </Box>
                                    </Paper>
                                ))}
                            </List>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};

export default AdminDashboard;