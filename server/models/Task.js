const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Task title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Task description is required'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    type: {
        type: String,
        required: [true, 'Task type is required'],
        enum: [
            'Emergency Response', 'Shelter Setup', 'Food Distribution',
            'Medical Support', 'Search & Rescue', 'Transportation',
            'Communication', 'Logistics', 'Technical Support',
            'Mental Health Support', 'Child Care', 'Elder Care',
            'Animal Rescue', 'Construction', 'Cleanup', 'Other'
        ]
    },
    priority: {
        type: String,
        required: [true, 'Priority level is required'],
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium'
    },
    status: {
        type: String,
        required: true,
        enum: ['Pending', 'Assigned', 'In Progress', 'Completed', 'Cancelled', 'Declined'],
        default: 'Pending'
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
            lat: Number,
            lng: Number
        }
    },
    requirements: {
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
            required: {
                type: Boolean,
                default: false
            }
        }],
        equipment: [String],
        certifications: [String],
        minVolunteers: {
            type: Number,
            default: 1
        },
        maxVolunteers: Number
    },
    timeline: {
        estimatedStart: {
            type: Date,
            required: [true, 'Estimated start time is required']
        },
        estimatedDuration: {
            type: Number, // in hours
            required: [true, 'Estimated duration is required']
        },
        deadline: {
            type: Date,
            required: [true, 'Deadline is required']
        },
        actualStart: Date,
        actualEnd: Date
    },
    assignedVolunteers: [{
        volunteerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Volunteer',
            required: true
        },
        assignedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['Assigned', 'Accepted', 'Declined', 'In Progress', 'Completed'],
            default: 'Assigned'
        },
        responseTime: Number, // in minutes
        actualHours: Number,
        notes: String
    }],
    disaster: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Disaster',
        required: [true, 'Associated disaster is required']
    },
    resources: {
        provided: [String],
        needed: [String],
        budget: {
            amount: Number,
            currency: {
                type: String,
                default: 'USD'
            }
        }
    },
    safety: {
        riskLevel: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Extreme'],
            default: 'Medium'
        },
        safetyEquipment: [String],
        safetyGuidelines: [String],
        emergencyProcedures: [String]
    },
    progress: {
        percentage: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        milestones: [{
            title: String,
            description: String,
            completed: {
                type: Boolean,
                default: false
            },
            completedAt: Date
        }],
        notes: [{
            content: String,
            author: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            timestamp: {
                type: Date,
                default: Date.now
            }
        }]
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isUrgent: {
        type: Boolean,
        default: false
    },
    tags: [String]
}, {
    timestamps: true
});

// Indexes for efficient querying
taskSchema.index({ 'status': 1, 'priority': 1 });
taskSchema.index({ 'disaster': 1, 'status': 1 });
taskSchema.index({ 'location.coordinates': '2dsphere' });
taskSchema.index({ 'assignedVolunteers.volunteerId': 1 });
taskSchema.index({ 'timeline.deadline': 1 });

// Virtual for task urgency
taskSchema.virtual('isOverdue').get(function() {
    return this.timeline.deadline < Date.now() && this.status !== 'Completed';
});

// Virtual for completion status
taskSchema.virtual('completionStatus').get(function() {
    if (this.status === 'Completed') return 'Completed';
    if (this.status === 'Cancelled') return 'Cancelled';
    if (this.isOverdue) return 'Overdue';
    if (this.status === 'In Progress') return 'In Progress';
    if (this.status === 'Assigned') return 'Assigned';
    return 'Pending';
});

// Method to assign volunteer
taskSchema.methods.assignVolunteer = function(volunteerId, assignedBy) {
    const existingAssignment = this.assignedVolunteers.find(
        assignment => assignment.volunteerId.toString() === volunteerId.toString()
    );
    
    if (existingAssignment) {
        throw new Error('Volunteer already assigned to this task');
    }
    
    this.assignedVolunteers.push({
        volunteerId,
        assignedAt: Date.now(),
        status: 'Assigned'
    });
    
    this.status = 'Assigned';
    this.assignedBy = assignedBy;
    
    return this.save();
};

// Method to update volunteer status
taskSchema.methods.updateVolunteerStatus = function(volunteerId, newStatus, notes = '') {
    const assignment = this.assignedVolunteers.find(
        assignment => assignment.volunteerId.toString() === volunteerId.toString()
    );
    
    if (!assignment) {
        throw new Error('Volunteer not assigned to this task');
    }
    
    assignment.status = newStatus;
    if (notes) assignment.notes = notes;
    
    if (newStatus === 'In Progress' && !this.timeline.actualStart) {
        this.timeline.actualStart = Date.now();
        this.status = 'In Progress';
    }
    
    if (newStatus === 'Accepted') {
        // Set top-level status to 'Assigned' when any volunteer accepts
        this.status = 'Assigned';
    }
    
    if (newStatus === 'Completed') {
        this.timeline.actualEnd = Date.now();
        this.progress.percentage = 100;
        this.status = 'Completed';
    }
    
    return this.save();
};

module.exports = mongoose.model('Task', taskSchema); 