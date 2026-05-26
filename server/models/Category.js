const mongoose = require("mongoose");
const CategorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    default: null,
  }, // נושא אב
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
  },
});
module.exports = mongoose.model("Category", CategorySchema);
