const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middlewares/auth');

// Middleware לבדיקת אדמין
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ msg: 'גישה נדחתה: נדרשות הרשאות מנהל' });
    }
};

// --- כל הנתיבים חייבים להשתמש בפונקציות קיימות מהקונטרולר ---

// עדכון מיתוג (לוגו ושם)
router.put('/group-brand', auth, isAdmin, adminController.updateGroupBrand);

// עדכון מיילים מאושרים
router.put('/update-emails', auth, isAdmin, adminController.updateAllowedEmails);

// ניהול דיווחים
router.get('/reports', auth, isAdmin, adminController.getReports);
router.put('/reports/:id/resolve', auth, isAdmin, adminController.resolveReport);
router.put('/comment/:id/relevant', auth, isAdmin, adminController.toggleCommentRelevance);

module.exports = router;