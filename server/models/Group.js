const mongoose = require("mongoose");
const GroupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: { type: String },
  accessCode: { type: String, unique: true }, // קוד כניסה ייחודי לחברה
  allowedEmails: [{ type: String }], // רשימת מיילים מאושרים
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model("Group", GroupSchema);
