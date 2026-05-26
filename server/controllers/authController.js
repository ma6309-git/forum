const User = require('../models/User');
const Group = require('../models/Group');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const multer = require('multer');
const path = require('path');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');

const storage = multer.diskStorage({
    destination: './uploads/profiles/',
    filename: (req, file, cb) => {
        cb(null, `user-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage }).single('profilePic');

// --- הרשמה ---
exports.register = async (req, res) => {
    const { name, email, password, accessCode } = req.body;
    try {
        const group = await Group.findOne({ accessCode });
        if (!group) return res.status(400).json({ msg: 'קוד גישה לא תקין' });

        if (!group.allowedEmails.includes(email)) {
            return res.status(400).json({ msg: 'המייל שלך לא אושר על ידי המנהל' });
        }

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'משתמש כבר קיים' });

        user = new User({ name, email, password, groupId: group._id, role: 'user' });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        await user.save();

        const payload = { id: user._id, groupId: user.groupId, role: user.role, email: user.email };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '10h' });

        res.json({ token, user: { id: user._id, name: user.name, role: user.role, groupId: user.groupId, email: user.email } });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

// --- התחברות ---
exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'פרטים שגויים' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'פרטים שגויים' });

        const payload = { id: user._id, groupId: user.groupId, role: user.role, email: user.email };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '10h' });

        res.json({ token, user: { id: user._id, name: user.name, role: user.role, groupId: user.groupId, email: user.email } });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

// --- קבלת פרטי המשתמש המחובר (נתיב /me) ---
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

// --- קבלת כל חברי הקבוצה ---
exports.getMembers = async (req, res) => {
    try {
        const members = await User.find({ groupId: req.user.groupId })
            .select('-password') // מוציא רק את הסיסמה, כל השאר (תמונה, טלפון וכו') עובר
            .sort({ name: 1 });
        res.json(members);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};
exports.sendMemberEmail = async (req, res) => {
    const { to, subject, message } = req.body;

    try {
        // הגדרת המייל שממנו נשלחות ההודעות (למשל ה-Gmail של האתר)
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER, // המייל שלך ב-.env
                pass: process.env.EMAIL_PASS  // סיסמת אפליקציה (App Password)
            }
        });

        const mailOptions = {
            from: req.user.email, // השולחת היא המשתמשת המחוברת
            to: to,               // הנמענת היא חברת הקבוצה
            subject: `הודעה חדשה מהפורום: ${subject}`,
            text: `הודעה מאת ${req.user.name}:\n\n${message}`
        };

        await transporter.sendMail(mailOptions);
        res.json({ msg: 'המייל נשלח בהצלחה!' });
    } catch (err) {
        res.status(500).send('שגיאה בשליחת המייל');
    }
};

// פונקציית עדכון פרופיל
exports.updateProfile = async (req, res) => {
    upload(req, res, async (err) => {
        if (err) return res.status(500).json({ msg: 'שגיאה בהעלאת התמונה' });

        try {
            const { name, phone, bio } = req.body;
            let updateData = { name, phone, bio };

            if (req.file) {
                updateData.profilePic = `http://localhost:5000/uploads/profiles/${req.file.filename}`;
            }

            const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-password');
            res.json(user);
        } catch (err) {
            res.status(500).send('שגיאת שרת בעדכון פרופיל');
        }
    });
};

// פונקציה להבאת סטטיסטיקות משתמש
exports.getUserStats = async (req, res) => {
    try {
        const questionsCount = await Discussion.countDocuments({ userId: req.user.id });
        const commentsCount = await Comment.countDocuments({ userId: req.user.id });
        
        // בונוס: ספירת לייקים שקיבלתי (על התגובות שלי)
        const myComments = await Comment.find({ userId: req.user.id });
        const totalLikesReceived = myComments.reduce((acc, curr) => acc + (curr.likes?.length || 0), 0);

        res.json({ questionsCount, commentsCount, totalLikesReceived });
    } catch (err) {
        res.status(500).send('שגיאה בטעינת סטטיסטיקות');
    }
};