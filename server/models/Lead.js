const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
    managerName: { type: String, required: true },
    companyName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    message: { type: String },
    status: { type: String, default: 'pending' }, // pending, contacted, approved
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Lead', LeadSchema);