import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Button, TextField, InputAdornment, CircularProgress, Stack, CardActionArea } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CreateIcon from '@mui/icons-material/Create';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import Sidebar from '../components/Sidebar';
import DiscussionCard from '../components/DiscussionCard';
import AddDiscussionModal from '../components/AddDiscussionModal';
import ForumBreadcrumbs from '../components/ForumBreadcrumbs';
import AlertMessage from '../components/AlertMessage';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { 
    fetchCategories, 
    fetchDiscussions, 
    fetchAllDiscussions, 
    setActiveCategory, 
    markCategoryAsRead 
} from '../features/forum/forumSlice';

const ForumPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' });
  const [discModalOpen, setDiscModalOpen] = useState(false);
  
  const { categories, activeCategory, discussions, searchPool, loading } = useSelector((state) => state.forum);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchAllDiscussions()); // טוען את כל הדיונים למאגר החיפוש בטעינה הראשונה
    dispatch(markCategoryAsRead(activeCategory));
  }, [activeCategory, dispatch]);

  useEffect(() => {
    if (activeCategory) {
      dispatch(fetchDiscussions(activeCategory));
      dispatch(markCategoryAsRead(activeCategory));
    }
  }, [activeCategory, dispatch]);

  const currentCategory = categories.find(c => c._id === activeCategory);
  const subCategories = categories.filter(c => c.parentId === activeCategory);
  const isParentCategory = subCategories.length > 0;

  // לוגיקת החיפוש הגלובלי:
  // אם המשתמשת מקלידה, אנחנו מחפשים ב-searchPool (כל הדיונים של החברה)
  // אם היא לא מקלידה, אנחנו מציגים את הדיונים של הקטגוריה הנוכחית (discussions)
  const isSearching = searchQuery.length > 0;
  const displaySource = isSearching ? searchPool : discussions;

  const filteredDiscussions = displaySource.filter(disc => 
    disc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    disc.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: '#f4f6f8', minHeight: 'calc(100vh - 64px)' }}>
      <Box sx={{ width: 280, flexShrink: 0 }}>
        <Sidebar onCategoryAdd={() => setSnackbar({ open: true, msg: 'נוסף בהצלחה!', severity: 'success' })} />
      </Box>

      <Box sx={{ flexGrow: 1, p: 4 }}>
        <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
          
          <ForumBreadcrumbs />

          {/* שורת חיפוש גלובלית */}
          <Box sx={{ display: 'flex', gap: 2, mb: 4, alignItems: 'center' }}>
            <Paper variant="outlined" sx={{ flexGrow: 1, p: 0.5, borderRadius: 2, display: 'flex', alignItems: 'center', bgcolor: '#fff' }}>
              <TextField 
                fullWidth 
                placeholder="חפשי בכל הפורום (שאלות מכל הנושאים)..." 
                variant="standard" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{ 
                    disableUnderline: true, 
                    startAdornment: <InputAdornment position="start"><SearchIcon sx={{ mx: 1, color: '#1976d2' }} /></InputAdornment> 
                }} 
                sx={{ px: 1 }} 
              />
            </Paper>
            <Button 
                variant="contained" 
                startIcon={<CreateIcon />} 
                disabled={!activeCategory || isParentCategory || isSearching} 
                onClick={() => setDiscModalOpen(true)} 
                sx={{ fontWeight: 'bold', borderRadius: 2, px: 4, py: 1.2, whiteSpace: 'nowrap' }}
            >
                שאלה חדשה
            </Button>
          </Box>

          <Typography variant="h4" fontWeight="800" sx={{ mb: 3, color: '#212b36' }}>
            {isSearching ? `תוצאות חיפוש עבור: "${searchQuery}"` : currentCategory ? currentCategory.name : "כל הדיונים"}
          </Typography>

          {/* אם מחפשים - מציגים רק תוצאות. אם לא מחפשים - מציגים כרגיל (תתי נושאים או שאלות) */}
          {!isSearching && activeCategory && isParentCategory ? (
            <Stack spacing={1.5}>
              {subCategories.map((sub) => (
                <Paper key={sub._id} elevation={0} sx={{ borderRadius: 3, border: '1px solid #e0e4e8', overflow: 'hidden', transition: 'all 0.2s', '&:hover': { borderColor: '#1976d2', bgcolor: '#f8faff' } }}>
                  <CardActionArea onClick={() => dispatch(setActiveCategory(sub._id))} sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" sx={{ fontWeight: '700', color: '#2c3e50' }}>{sub.name}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', color: '#1976d2' }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold', ml: 1 }}>צפי בדיונים</Typography>
                        <ChevronLeftIcon />
                      </Box>
                    </Box>
                  </CardActionArea>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Box sx={{ minHeight: '400px' }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>
              ) : filteredDiscussions.length > 0 ? (
                filteredDiscussions.map((disc) => (
                  <DiscussionCard key={disc._id} discussion={disc} onClick={() => navigate(`/discussion/${disc._id}`)} />
                ))
              ) : (
                <Box sx={{ p: 10, textAlign: 'center', bgcolor: '#fff', borderRadius: 3, border: '1px dashed #e0e4e8' }}>
                    <Typography variant="h6" color="#919eab">
                        {isSearching ? "לא נמצאו תוצאות בחיפוש גלובלי" : "אין עדיין שאלות להצגה."}
                    </Typography>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>

      <AddDiscussionModal open={discModalOpen} handleClose={() => setDiscModalOpen(false)} categoryId={activeCategory} categoryName={currentCategory?.name} onSuccess={() => { setSnackbar({ open: true, msg: 'השאלה פורסמה בהצלחה!', severity: 'success' }); dispatch(fetchAllDiscussions()); }} />
      <AlertMessage open={snackbar.open} message={snackbar.msg} severity={snackbar.severity} handleClose={() => setSnackbar({ ...snackbar, open: false })} />
    </Box>
  );
};

export default ForumPage;