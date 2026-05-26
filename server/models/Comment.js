const mongoose = require("mongoose");
const CommentSchema = new mongoose.Schema({
  content: { type: String, required: true },
  discussionId: { type: mongoose.Schema.Types.ObjectId, ref: "Discussion" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  isRelevant: { type: Boolean, default: false }, // סימון מנהל
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], 
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model("Comment", CommentSchema);
