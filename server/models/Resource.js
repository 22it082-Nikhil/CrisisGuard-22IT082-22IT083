const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    description: { type: String, required: [true, 'Description is required'], maxlength: 2000 },
    category: { type: String, default: 'General' },
    quantity: { type: Number, default: 1, min: 0 },
    unit: { type: String, default: '' },
    condition: { type: String, enum: ['New', 'Good', 'Used', 'Damaged'], default: 'Good' },
    available: { type: Boolean, default: true },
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
    contact: {
        phone: { type: String, default: '' },
        email: { type: String, default: '' }
    },
    image: {
        data: Buffer,
        contentType: String,
        filename: String
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPublic: { type: Boolean, default: true }
}, { timestamps: true });

resourceSchema.index({ 'location.city': 1, category: 1, available: 1 });

module.exports = mongoose.model('Resource', resourceSchema); 