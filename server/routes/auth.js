const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middlewares/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', auth, authController.getMe); // חשוב לוודא שזה קיים בשביל loadUser
router.get('/members', auth, authController.getMembers); // הנתיב החדש
router.post('/send-email', auth, authController.sendMemberEmail);
router.put('/profile', auth, authController.updateProfile);
router.get('/stats', auth, authController.getUserStats);

module.exports = router;