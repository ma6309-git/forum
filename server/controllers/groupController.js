const Group = require("../models/Group");
const Lead = require("../models/Lead");

exports.createGroup = async (req, res) => {
  const { name, accessCode, allowedEmails, logo } = req.body;
  try {
    const group = new Group({ name, accessCode, allowedEmails, logo });
    await group.save();
    res.json(group);
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

exports.updateGroupDetails = async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(req.user.groupId, req.body, {
      new: true,
    });
    res.json(group);
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

exports.getGroupInfo = async (req, res) => {
  try {
    const group = await Group.findById(req.user.groupId);
    res.json(group);
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

// שליחת בקשה לפתיחת קבוצה חדשה
exports.requestGroup = async (req, res) => {
  try {
    const { managerName, companyName, email, phone, message } = req.body;
    const newLead = new Lead({
      managerName,
      companyName,
      email,
      phone,
      message,
    });
    await newLead.save();
    res.status(201).json({ msg: "הבקשה התקבלה, נחזור אליך בקרוב!" });
  } catch (err) {
    res.status(500).send("שגיאת שרת");
  }
};
