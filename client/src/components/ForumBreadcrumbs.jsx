import React from 'react';
import { Breadcrumbs, Link, Typography, Box } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext'; // נשתמש בזה כיוון הפוך ל-RTL
import { useSelector, useDispatch } from 'react-redux';
import { setActiveCategory } from '../features/forum/forumSlice';

const ForumBreadcrumbs = () => {
  const { categories, activeCategory } = useSelector((state) => state.forum);
  const dispatch = useDispatch();

  // מציאת הנושא הנוכחי והאבא שלו
  const currentCat = categories.find(c => c._id === activeCategory);
  const parentCat = currentCat?.parentId ? categories.find(c => c._id === currentCat.parentId) : null;

  return (
    <Box sx={{ mb: 2 }}>
      <Breadcrumbs 
        separator={<NavigateNextIcon fontSize="small" sx={{ transform: 'rotate(180deg)' }} />} 
        aria-label="breadcrumb"
      >
        <Link
          underline="hover"
          color="inherit"
          sx={{ cursor: 'pointer', fontSize: '0.85rem' }}
          onClick={() => dispatch(setActiveCategory(null))}
        >
          כל הנושאים
        </Link>
        
        {parentCat && (
          <Typography color="inherit" sx={{ fontSize: '0.85rem' }}>
            {parentCat.name}
          </Typography>
        )}

        {currentCat && (
          <Typography color="text.primary" sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>
            {currentCat.name}
          </Typography>
        )}
      </Breadcrumbs>
    </Box>
  );
};

export default ForumBreadcrumbs;