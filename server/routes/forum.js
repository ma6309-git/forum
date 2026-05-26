const express = require('express');
const router = express.Router();
const forumController = require('../controllers/forumController');
const auth = require('../middlewares/auth');

// --- נתיבי קטגוריות (נושאים) ---
router.get('/categories', auth, forumController.getCategories);
router.post('/categories', auth, forumController.createCategory);
router.delete('/categories/:id', auth, forumController.deleteCategory);
router.post('/categories/:categoryId/read', auth, forumController.markCategoryAsRead);

// --- נתיבי דיונים (שאלות) ---
// שימי לב: שיניתי ל-fetchDiscussionsWithReadStatus כדי שהנקודה הכחולה תעבוד!
router.get('/discussions/:categoryId', auth, forumController.fetchDiscussionsWithReadStatus);
router.get('/discussions/all/global', auth, forumController.getAllDiscussions);
router.post('/discussions', auth, forumController.createDiscussion);
router.post('/discussions/:discussionId/read', auth, forumController.markAsRead);

// --- נתיבי תגובות ---
router.get('/comments/:discussionId', auth, forumController.getCommentsByDiscussion);
router.post('/comments', auth, forumController.addComment);
router.put('/comments/:id/like', auth, forumController.toggleLikeComment);

// --- ניהול ודיווחים ---
router.post('/report', auth, forumController.createReport);

module.exports = router;