const mongoose = require('mongoose');

const shelterSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Shelter name is required'],
        trim: true,
        maxlength: [200, 'Name cannot exceed 200 characters']
    },
    description: {
        type: String,
        default: ''
    },
    location: {
        address: { type: String, required: [true, 'Address is required'] },
        city: { type: String, required: [true, 'City is required'] },
        state: { type: String, required: [true, 'State is required'] },
        zipCode: { type: String, default: '' },
        coordinates: {
            lat: { type: Number, required: [true, 'Latitude is required'] },
            lng: { type: Number, required: [true, 'Longitude is required'] }
        }
    },
    capacity: {
        type: Number,
        default: 0,
        min: 0
    },
    currentOccupancy: {
        type: Number,
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: ['Open', 'Full', 'Closed'],
        default: 'Open'
    },
    amenities: [String],
    contact: {
        phone: { type: String, default: '' },
        email: { type: String, default: '' }
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

shelterSchema.index({ 'location.city': 1, status: 1 });
shelterSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('Shelter', shelterSchema); 