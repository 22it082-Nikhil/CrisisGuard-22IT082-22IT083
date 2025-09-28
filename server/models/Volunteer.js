const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    skills: [{
        name: {
            type: String,
            required: true
        },
        level: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
            default: 'Beginner'
        },
        certified: {
            type: Boolean,
            default: false
        },
        certificationDate: Date,
        issuingAuthority: String
    }],
    availability: {
        isAvailable: {
            type: Boolean,
            default: true
        },
        schedule: [{
            day: {
                type: String,
                enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            },
            startTime: String,
            endTime: String,
            isAvailable: {
                type: Boolean,
                default: true
            }
        }],
        emergencyAvailability: {
            type: Boolean,
            default: true
        }
    },
    performance: {
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },
        totalTasks: {
            type: Number,
            default: 0
        },
        completedTasks: {
            type: Number,
            default: 0
        },
        declinedTasks: {
            type: Number,
            default: 0
        },
        totalHours: {
            type: Number,
            default: 0
        },
        averageResponseTime: {
            type: Number, // in minutes
            default: 0
        }
    },
    specializations: [{
        type: String,
        enum: [
            'First Aid', 'Search & Rescue', 'Communication', 'Logistics',
            'Medical Support', 'Food Distribution', 'Shelter Management',
            'Transportation', 'Technical Support', 'Mental Health Support',
            'Child Care', 'Elder Care', 'Animal Rescue', 'Construction',
            'Electrical', 'Plumbing', 'Cooking', 'Translation'
        ]
    }],
    training: [{
        name: String,
        date: Date,
        provider: String,
        certificate: String,
        expiryDate: Date
    }],
    emergencyContacts: [{
        name: String,
        relationship: String,
        phone: String,
        email: String
    }],
    preferences: {
        maxDistance: {
            type: Number,
            default: 50 // in miles
        },
        preferredTaskTypes: [String],
        maxHoursPerWeek: {
            type: Number,
            default: 20
        }
    },
    status: {
        type: String,
        enum: ['Available', 'Busy', 'Unavailable', 'On Mission'],
        default: 'Available'
    },
    lastActive: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for location-based queries
volunteerSchema.index({ 'userId': 1 });
volunteerSchema.index({ 'status': 1 });
volunteerSchema.index({ 'skills.name': 1 });

// Virtual for completion rate
volunteerSchema.virtual('completionRate').get(function() {
    if (this.performance.totalTasks === 0) return 0;
    return (this.performance.completedTasks / this.performance.totalTasks) * 100;
});

// Method to update performance metrics
volunteerSchema.methods.updatePerformance = function(taskCompleted, hours, responseTime) {
    if (taskCompleted) {
        this.performance.completedTasks += 1;
        this.performance.totalHours += hours || 0;
    }
    this.performance.totalTasks += 1;
    
    if (responseTime) {
        const currentAvg = this.performance.averageResponseTime;
        const totalTasks = this.performance.totalTasks;
        this.performance.averageResponseTime = ((currentAvg * (totalTasks - 1)) + responseTime) / totalTasks;
    }
    
    return this.save();
};

module.exports = mongoose.model('Volunteer', volunteerSchema); 