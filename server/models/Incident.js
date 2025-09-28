const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    description: { type: String, required: [true, 'Description is required'], maxlength: 2000 },
    type: { type: String, default: 'General' },
    status: { type: String, enum: ['Open','In Review','Resolved','Closed'], default: 'Open' },
    location: {
        address: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' },
        zipCode: { type: String, default: '' },
        coordinates: {
            lat: { type: Number },
            lng: { type: Number }
        }
    },
    image: {
        data: Buffer,
        contentType: String,
        filename: String
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPublic: { type: Boolean, default: true }
}, { timestamps: true });

incidentSchema.index({ 'location.city': 1, status: 1 });

module.exports = mongoose.model('Incident', incidentSchema); 