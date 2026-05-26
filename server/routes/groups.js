const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const groupController = require('../controllers/groupController');

router.post('/request-group', groupController.requestGroup); // ליצירת חברה חדשה במערכת
router.get('/me', auth, groupController.getGroupInfo);
router.put('/update', auth, groupController.updateGroupDetails);

module.exports = router;