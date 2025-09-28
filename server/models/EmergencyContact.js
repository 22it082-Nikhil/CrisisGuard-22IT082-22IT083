const mongoose = require('mongoose');

const EmergencyContactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name for the contact'],
        trim: true
    },
    contactNumber: {
        type: String,
        required: [true, 'Please add a contact number']
    },
    category: {
        type: String,
        required: [true, 'Please specify a category (e.g., Police, Hospital, Fire Dept)'],
        enum: ['Police', 'Hospital', 'Fire Dept', 'Government', 'Other']
    },
    city: {
        type: String,
        trim: true
    },
    state: {
        type: String,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('EmergencyContact', EmergencyContactSchema);
