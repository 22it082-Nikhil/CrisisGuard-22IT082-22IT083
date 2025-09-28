const mongoose = require('mongoose');

const disasterSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Disaster title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    type: {
        type: String,
        required: [true, 'Disaster type is required'],
        enum: [
            'Earthquake', 'Flood', 'Wildfire', 'Hurricane', 'Tornado',
            'Tsunami', 'Volcanic Eruption', 'Landslide', 'Drought',
            'Heatwave', 'Blizzard', 'Avalanche', 'Chemical Spill',
            'Nuclear Accident', 'Pandemic', 'Terrorist Attack', 'Other'
        ]
    },
    severity: {
        type: String,
        required: [true, 'Severity level is required'],
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium'
    },
    status: {
        type: String,
        required: true,
        enum: ['Active', 'Under Control', 'Resolved', 'Monitoring'],
        default: 'Active'
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    location: {
        address: {
            type: String,
            required: [true, 'Address is required']
        },
        city: {
            type: String,
            required: [true, 'City is required']
        },
        state: {
            type: String,
            required: [true, 'State is required']
        },
        zipCode: String,
        coordinates: {
            lat: {
                type: Number,
                required: [true, 'Latitude is required']
            },
            lng: {
                type: Number,
                required: [true, 'Longitude is required']
            }
        },
        affectedArea: {
            radius: Number, // in miles
            description: String
        }
    },
    timeline: {
        startDate: {
            type: Date,
            required: [true, 'Start date is required']
        },
        endDate: Date,
        lastUpdated: {
            type: Date,
            default: Date.now
        }
    },
    impact: {
        casualties: {
            injured: {
                type: Number,
                default: 0
            },
            fatalities: {
                type: Number,
                default: 0
            }
        },
        propertyDamage: {
            type: String,
            enum: ['Minimal', 'Minor', 'Moderate', 'Severe', 'Catastrophic'],
            default: 'Minimal'
        },
        infrastructureAffected: [String],
        estimatedCost: {
            amount: Number,
            currency: {
                type: String,
                default: 'USD'
            }
        }
    },
    resources: {
        required: [String],
        available: [String],
        needed: [String]
    },
    safetyGuidelines: [{
        title: String,
        description: String,
        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Critical']
        }
    }],
    evacuationInfo: {
        isEvacuationRequired: {
            type: Boolean,
            default: false
        },
        evacuationCenters: [{
            name: String,
            address: String,
            capacity: Number,
            currentOccupancy: Number
        }],
        evacuationRoutes: [String]
    },
    contactInfo: {
        emergencyHotline: String,
        commandCenter: String,
        mediaContact: String,
        additionalContacts: [{
            name: String,
            role: String,
            phone: String,
            email: String
        }]
    },
    media: {
        images: [String],
        videos: [String],
        documents: [String]
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    tags: [String]
}, {
    timestamps: true
});

// Indexes for efficient querying
disasterSchema.index({ 'location.coordinates': '2dsphere' });
disasterSchema.index({ 'type': 1, 'severity': 1 });
disasterSchema.index({ 'status': 1, 'timeline.startDate': -1 });
disasterSchema.index({ 'isPublic': 1, 'status': 1 });

// Virtual for duration
disasterSchema.virtual('duration').get(function() {
    if (!this.timeline.endDate) return null;
    return this.timeline.endDate - this.timeline.startDate;
});

// Method to update status
disasterSchema.methods.updateStatus = function(newStatus, updatedBy) {
    this.status = newStatus;
    this.updatedBy = updatedBy;
    this.timeline.lastUpdated = Date.now();
    
    if (newStatus === 'Resolved') {
        this.timeline.endDate = Date.now();
    }
    
    return this.save();
};

// Pre-save middleware to update lastUpdated
disasterSchema.pre('save', function(next) {
    this.timeline.lastUpdated = Date.now();
    next();
});

module.exports = mongoose.model('Disaster', disasterSchema); 