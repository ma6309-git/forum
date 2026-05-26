const Category = require('../models/Category');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');
const Report = require('../models/Report');
const ReadStatus = require('../models/ReadStatus');

// --- קטגוריות (נושאים) ---

// שליפת כל הקטגוריות כולל סימון האם יש בהן משהו שלא נקרא
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find({ groupId: req.user.groupId });
        const readStatuses = await ReadStatus.find({ userId: req.user.id });

        const categoriesWithStatus = await Promise.all(categories.map(async (cat) => {
            const discussions = await Discussion.find({ categoryId: cat._id });
            
            let isUnread = false;
            for (let disc of discussions) {
                const status = readStatuses.find(s => s.discussionId.toString() === disc._id.toString());
                
                // לוגיקה משופרת: אם אין סטטוס בכלל, או אם העדכון האחרון היה יותר מ-2 שניות אחרי הקריאה האחרונה
                if (!status || (new Date(disc.updatedAt).getTime() > new Date(status.lastViewedAt).getTime() + 2000)) {
                    isUnread = true;
                    break; 
                }
            }
            return { ...cat._doc, isUnread };
        }));

        res.json(categoriesWithStatus);
    } catch (err) { res.status(500).send('Server Error'); }
};

// יצירת נושא חדש
exports.createCategory = async (req, res) => {
    try {
        const { name, parentId } = req.body;
        const newCategory = new Category({
            name,
            parentId: parentId || null,
            groupId: req.user.groupId
        });
        await newCategory.save();
        res.status(201).json(newCategory);
    } catch (err) {
        res.status(500).send('Error');
    }
};

// מחיקת קטגוריה (הפונקציה שהייתה חסרה!)
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ msg: 'נושא לא נמצא' });
        
        if (category.groupId.toString() !== req.user.groupId) {
            return res.status(403).json({ msg: 'אין הרשאה' });
        }

        // מחיקה של הנושא וגם של כל תתי-הנושאים שלו
        await Category.deleteMany({ $or: [{ _id: req.params.id }, { parentId: req.params.id }] });
        
        res.json({ msg: 'נמחק בהצלחה' });
    } catch (err) {
        res.status(500).send('Error');
    }
};

// --- דיונים (שאלות) ---

exports.fetchDiscussionsWithReadStatus = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const discussions = await Discussion.find({ categoryId, groupId: req.user.groupId })
            .populate('userId', 'name profilePic')
            .sort({ updatedAt: -1 });

        const readStatuses = await ReadStatus.find({ userId: req.user.id });

        const discussionsWithStatus = discussions.map(disc => {
            const status = readStatuses.find(s => s.discussionId.toString() === disc._id.toString());
            const isUnread = !status || new Date(disc.updatedAt || disc.createdAt) > new Date(status.lastViewedAt);
            return { ...disc._doc, isUnread };
        });
        res.json(discussionsWithStatus);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.getAllDiscussions = async (req, res) => {
    try {
        const discussions = await Discussion.find({ groupId: req.user.groupId })
            .populate('userId', 'name profilePic')
            .sort({ createdAt: -1 });
        res.json(discussions);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

exports.createDiscussion = async (req, res) => {
    try {
        const { title, content, categoryId } = req.body;
        const newDisc = new Discussion({
            title, content, categoryId,
            userId: req.user.id,
            groupId: req.user.groupId
        });
        await newDisc.save();
        const populatedDisc = await Discussion.findById(newDisc._id).populate('userId', 'name');
        res.status(201).json(populatedDisc);
    } catch (err) {
        res.status(500).send('Error');
    }
};

// --- תגובות ---

exports.addComment = async (req, res) => {
    try {
        const { content, discussionId } = req.body;
        const newComment = new Comment({ content, discussionId, userId: req.user.id, groupId: req.user.groupId });
        await newComment.save();
        await Discussion.findByIdAndUpdate(discussionId, { updatedAt: Date.now() });
        const populatedComment = await Comment.findById(newComment._id).populate('userId', 'name');
        res.status(201).json(populatedComment);
    } catch (err) {
        res.status(500).send('Error');
    }
};

exports.getCommentsByDiscussion = async (req, res) => {
    try {
        const comments = await Comment.find({ discussionId: req.params.discussionId })
            .populate('userId', 'name profilePic')
            .sort({ createdAt: 1 });
        res.json(comments);
    } catch (err) {
        res.status(500).send('Error');
    }
};

exports.toggleLikeComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        const likeIndex = comment.likes.indexOf(req.user.id);
        if (likeIndex > -1) comment.likes.splice(likeIndex, 1);
        else comment.likes.push(req.user.id);
        await comment.save();
        const updatedComment = await Comment.findById(comment._id).populate('userId', 'name');
        res.json(updatedComment);
    } catch (err) {
        res.status(500).send('Error');
    }
};

// --- דיווחים וקריאה ---

exports.createReport = async (req, res) => {
    try {
        const { categoryId, reason } = req.body;
        const newReport = new Report({ reporterId: req.user.id, categoryId, reason, groupId: req.user.groupId });
        await newReport.save();
        res.status(201).json({ msg: 'Reported' });
    } catch (err) { res.status(500).send('Error'); }
};

exports.markAsRead = async (req, res) => {
    try {
        const { discussionId } = req.params;
        await ReadStatus.findOneAndUpdate(
            { userId: req.user.id, discussionId },
            { lastViewedAt: new Date(Date.now() + 5000) }, // מוסיף 5 שניות לביטחון
            { upsert: true }
        );
        res.json({ discussionId });
    } catch (err) { res.status(500).send('Error'); }
};

exports.markCategoryAsRead = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const discussions = await Discussion.find({ categoryId });

        const updatePromises = discussions.map(disc => 
            ReadStatus.findOneAndUpdate(
                { userId: req.user.id, discussionId: disc._id },
                { lastViewedAt: new Date(Date.now() + 5000) }, // מוסיף 5 שניות לביטחון
                { upsert: true }
            )
        );

        await Promise.all(updatePromises);
        res.json({ categoryId }); // מחזיר את ה-ID לעדכון הסטייט
    } catch (err) { res.status(500).send('Error'); }
};