import React, { useState } from 'react';
import { 
  List, ListItemButton, Collapse, Box, Typography, Button, 
  IconButton, Menu, MenuItem, ListItemIcon 
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';

// אייקונים
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@mui/icons-material/Add';
import ReportIcon from '@mui/icons-material/Report';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';

// לוגיקה
import { setActiveCategory } from '../features/forum/forumSlice';
import api from '../services/api';
import AddCategoryModal from './AddCategoryModal';

const Sidebar = ({ onCategoryAdd }) => {
  const { categories, activeCategory } = useSelector((state) => state.forum);
  const dispatch = useDispatch();
  
  // ניהול מודאל הוספה
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedParent, setSelectedParent] = useState({ id: null, name: "" });

  // ניהול תפריט 3 נקודות
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuCat, setMenuCat] = useState(null);
  
  // ניהול פתיחת קטגוריות
  const [openStates, setOpenStates] = useState({});

  const handleToggleCollapse = (id) => {
    setOpenStates(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenMenu = (event, cat) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setMenuCat(cat);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setMenuCat(null);
  };

  const handleReportRequest = async () => {
    const reason = window.prompt(`מדוע את/ה מבקש/ת למחוק את "${menuCat?.name}"?`);
    if (reason) {
      try {
        await api.post('/forum/report', { categoryId: menuCat._id, reason });
        alert("בקשת המחיקה נשלחה למנהל המערכת.");
      } catch (err) {
        alert("שגיאה בשליחת הבקשה.");
      }
    }
    handleCloseMenu();
  };

  const mainCategories = categories.filter(cat => !cat.parentId);

  return (
    <Box sx={{ width: '100%', height: '100vh', bgcolor: '#fff', borderLeft: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column' }}>
      
      {/* כפתור נושא חדש */}
      <Box sx={{ p: 2 }}>
        <Button 
            fullWidth startIcon={<AddIcon />} 
            onClick={() => { setSelectedParent({ id: null, name: "" }); setModalOpen(true); }}
            sx={{ bgcolor: '#f1f3f4', color: '#3c4043', fontWeight: '600', borderRadius: '24px', py: 1, textTransform: 'none', '&:hover': { bgcolor: '#e8eaed' }, boxShadow: 'none' }}
        >
            נושא חדש
        </Button>
      </Box>

      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        <List component="nav" disablePadding>
            {mainCategories.map((cat) => {
                const subCats = categories.filter(sub => sub.parentId === cat._id);
                const hasSubs = subCats.length > 0;
                const isOpen = openStates[cat._id];
                const isSelected = activeCategory === cat._id;

                return (
                    <React.Fragment key={cat._id.toString()}>
                        {/* נושא ראשי */}
                        <ListItemButton 
                            onClick={() => {
                                handleToggleCollapse(cat._id);
                                dispatch(setActiveCategory(cat._id));
                            }}
                            sx={{ 
                                py: 1.2, px: 2, borderRadius: '0 24px 24px 0', ml: 1, 
                                bgcolor: isSelected ? '#e8f0fe' : 'transparent',
                                // לוגיקה: ב-hover מראה את dots ומסתיר את unread
                                '&:hover .dots-btn': { display: 'inline-flex' },
                                '&:hover .unread-indicator': { display: 'none' }
                            }}
                        >
                            <Box sx={{ minWidth: 30, display: 'flex' }}>
                                {hasSubs ? (isOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />) : null}
                            </Box>
                            
                            <Typography style={{ fontWeight: '700', fontSize: '15.5px', color: '#202124', flexGrow: 1 }}>
                                {cat.name}
                            </Typography>

                            {/* נקודה כחולה (רק אם לא נקרא) */}
                            {cat.isUnread && (
                                <Box className="unread-indicator" sx={{ width: 10, height: 10, bgcolor: '#1976d2', borderRadius: '50%', ml: 1 }} />
                            )}

                            <IconButton className="dots-btn" size="small" onClick={(e) => handleOpenMenu(e, cat)} sx={{ display: 'none' }}>
                                <MoreVertIcon fontSize="small" />
                            </IconButton>
                        </ListItemButton>

                        {/* אזור תתי-נושאים */}
                        <Collapse in={isOpen} timeout="auto" unmountOnExit>
                            <Box sx={{ marginRight: '18px', borderRight: '1.5px solid #eaecf0', mb: 0.5 }}>
                                <List component="div" disablePadding>
                                    {subCats.map((sub) => {
                                        const isSubSelected = activeCategory === sub._id;
                                        return (
                                            <ListItemButton 
                                                key={sub._id.toString()} 
                                                onClick={() => dispatch(setActiveCategory(sub._id))}
                                                sx={{ 
                                                    py: 0.5, paddingRight: '15px !important', marginLeft: "35px",
                                                    borderRadius: '0 15px 15px 0',
                                                    bgcolor: isSubSelected ? '#f1f3f4' : 'transparent',
                                                    '&:hover .dots-btn': { display: 'inline-flex' },
                                                    '&:hover .unread-indicator': { display: 'none' }
                                                }}
                                            >
                                                <Typography style={{ fontSize: '13.5px', color: isSubSelected ? '#1967d2' : '#5f6368', fontWeight: isSubSelected ? '700' : '500', flexGrow: 1 }}>
                                                    {sub.name}
                                                </Typography>

                                                {sub.isUnread && (
                                                    <Box className="unread-indicator" sx={{ width: 8, height: 8, bgcolor: '#1976d2', borderRadius: '50%', ml: 1 }} />
                                                )}

                                                <IconButton className="dots-btn" size="small" onClick={(e) => handleOpenMenu(e, sub)} sx={{ display: 'none' }}>
                                                    <MoreVertIcon fontSize="small" />
                                                </IconButton>
                                            </ListItemButton>
                                        );
                                    })}
                                </List>
                            </Box>
                        </Collapse>
                    </React.Fragment>
                );
            })}
        </List>
      </Box>

      {/* תפריט אפשרויות */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseMenu} PaperProps={{ sx: { borderRadius: '18px', minWidth: '220px' } }}>
        {menuCat && !menuCat.parentId && (
            <MenuItem onClick={() => { setSelectedParent({ id: menuCat._id, name: menuCat.name }); handleCloseMenu(); setModalOpen(true); }} sx={{ py: 1.2 }}>
                <ListItemIcon><CreateNewFolderIcon fontSize="small" color="primary" /></ListItemIcon>
                <Typography sx={{ fontWeight: '700', fontSize: '15px' }}>הוספת תת נושא</Typography>
            </MenuItem>
        )}
        <MenuItem onClick={handleReportRequest} sx={{ py: 1.2 }}>
            <ListItemIcon><ReportIcon fontSize="small" color="error" /></ListItemIcon>
            <Typography sx={{ fontWeight: '700', fontSize: '15px', color: 'error.main' }}>דיווח / בקשת מחיקה</Typography>
        </MenuItem>
      </Menu>

      <AddCategoryModal open={modalOpen} handleClose={() => setModalOpen(false)} parentId={selectedParent.id} parentName={selectedParent.name} onSuccess={onCategoryAdd} />
    </Box>
  );
};

export default Sidebar;