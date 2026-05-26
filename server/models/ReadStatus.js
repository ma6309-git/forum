const mongoose = require('mongoose');

const ReadStatusSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    discussionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Discussion', required: true },
    lastViewedAt: { type: Date, default: Date.now }
});

// יוצר אינדקס ייחודי כדי שכל משתמש יקבל רק שורה אחת לכל דיון
ReadStatusSchema.index({ userId: 1, discussionId: 1 }, { unique: true });

module.exports = mongoose.model('ReadStatus', ReadStatusSchema);