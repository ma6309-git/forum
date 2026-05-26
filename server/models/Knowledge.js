const mongoose = require("mongoose");

const KnowledgeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Knowledge", KnowledgeSchema);
