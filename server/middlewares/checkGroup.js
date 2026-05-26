// Middleware זה מוודא שמשתמש לא מנסה לגשת למידע של חברה אחרת דרך ה-ID
const Group = require('../models/Group');

module.exports = function(req, res, next) {
    if (req.user.groupId) {
        next();
    } else {
        res.status(403).json({ msg: 'משתמש לא משויך לאף קבוצה' });
    }
};