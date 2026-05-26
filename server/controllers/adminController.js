const multer = require('multer');
const path = require('path');
const Group = require('../models/Group');
const Report = require('../models/Report');
const Category = require('../models/Category');
const Comment = require('../models/Comment'); // השורה הזו כנראה הייתה חסרה וגרמה ל-500!

// הגדרות Multer
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, `logo-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage }).single('logo');

// --- פונקציות הניהול ---

// עדכון מיתוג
exports.updateGroupBrand = async (req, res) => {
    upload(req, res, async (err) => {
        if (err) return res.status(500).json({ msg: 'שגיאה בהעלאה' });
        try {
            const { name } = req.body;
            let updateData = { name };
            if (req.file) updateData.logo = `http://localhost:5000/uploads/${req.file.filename}`;
            else if (req.body.logo) updateData.logo = req.body.logo;

            const group = await Group.findByIdAndUpdate(req.user.groupId, updateData, { new: true });
            res.json(group);
        } catch (err) { res.status(500).send('Error'); }
    });
};

// עדכון מיילים
exports.updateAllowedEmails = async (req, res) => {
    try {
        const { emails } = req.body;
        const group = await Group.findByIdAndUpdate(req.user.groupId, { allowedEmails: emails }, { new: true });
        res.json(group);
    } catch (err) { res.status(500).send('Error'); }
};

// ניהול דיווחים
exports.getReports = async (req, res) => {
    try {
        const reports = await Report.find({ groupId: req.user.groupId, status: 'pending' })
            .populate('reporterId', 'name email')
            .populate('categoryId', 'name')
            .sort({ createdAt: -1 });
        res.json(reports);
    } catch (err) { res.status(500).send('Error'); }
};

exports.resolveReport = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);
        if (!report || report.groupId.toString() !== req.user.groupId) return res.status(404).send();
        report.status = 'resolved';
        await report.save();
        res.json({ msg: 'Resolved' });
    } catch (err) { res.status(500).send('Error'); }
};

// הפונקציה שגרמה לבעיה - עכשיו היא תקינה כי Comment מיובא למעלה
exports.toggleCommentRelevance = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ msg: 'תגובה לא נמצאה' });

        if (comment.groupId.toString() !== req.user.groupId) {
            return res.status(403).json({ msg: 'אין הרשאה' });
        }

        comment.isRelevant = !comment.isRelevant;
        await comment.save();
        
        const updatedComment = await Comment.findById(comment._id).populate('userId', 'name');
        res.json(updatedComment);
    } catch (err) {
        console.error("שגיאה בשרת:", err.message);
        res.status(500).send('שגיאת שרת פנימית');
    }
};