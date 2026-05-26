const mongoose = require("mongoose");
const Group = require("./models/Group");
require("dotenv").config();

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    const newGroup = new Group({
      name: "חברה לדוגמה",
      accessCode: "12345", // זה הקוד שתשתמשי בו ברישום
      allowedEmails: ["test@gmail.com"], // המייל שתשתמשי בו
      logo: "",
    });
    await newGroup.save();
    console.log("חברה ראשונה נוצרה בהצלחה! אפשר למחוק את הקובץ הזה.");
    process.exit();
  })
  .catch((err) => console.log(err));
