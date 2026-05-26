const mongoose = require('mongoose'); // השורה הזו הייתה חסרה!

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    
    // השדות החדשים שהוספנו לפרופיל האישי
    profilePic: { type: String, default: '' },
    phone: { type: String, default: '' },
    bio: { type: String, default: '' }, 
    
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);