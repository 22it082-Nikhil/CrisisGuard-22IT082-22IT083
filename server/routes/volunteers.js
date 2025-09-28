const express = require('express');
const router = express.Router();
const Volunteer = require('../models/Volunteer');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Get all volunteers with search and filters
router.get('/', protect, async (req, res) => {
    try {
        const { search, status, skill, specialization, city } = req.query;
        
        // Build query
        let query = {};
        
        // Search by name, email, or phone (through User model)
        if (search) {
            const userQuery = {
                $or: [
                    { firstName: { $regex: search, $options: 'i' } },
                    { lastName: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { phone: { $regex: search, $options: 'i' } }
                ]
            };
            
            const users = await User.find(userQuery).select('_id');
            query.userId = { $in: users.map(u => u._id) };
        }
        
        // Filter by status
        if (status && status !== 'all') {
            query.status = status;
        }
        
        // Filter by skill
        if (skill) {
            query['skills.name'] = { $regex: skill, $options: 'i' };
        }
        
        // Filter by specialization
        if (specialization) {
            query.specializations = { $regex: specialization, $options: 'i' };
        }
        
        // Filter by city (through User model)
        if (city) {
            const usersInCity = await User.find({
                'location.city': { $regex: city, $options: 'i' }
            }).select('_id');
            query.userId = { $in: usersInCity.map(u => u._id) };
        }
        
        // Get volunteers with populated user data
        const volunteers = await Volunteer.find(query)
            .populate('userId', 'firstName lastName email phone location emergencyContacts createdAt')
            .sort({ createdAt: -1 });
        
        res.json({
            success: true,
            data: volunteers,
            count: volunteers.length
        });
        
    } catch (error) {
        console.error('Error fetching volunteers:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch volunteers',
            error: error.message
        });
    }
});

// Get volunteer by ID
router.get('/:id', protect, async (req, res) => {
    try {
        const volunteer = await Volunteer.findById(req.params.id)
            .populate('userId', 'firstName lastName email phone location emergencyContacts createdAt');
        
        if (!volunteer) {
            return res.status(404).json({
                success: false,
                message: 'Volunteer not found'
            });
        }
        
        res.json({
            success: true,
            data: volunteer
        });
        
    } catch (error) {
        console.error('Error fetching volunteer:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch volunteer',
            error: error.message
        });
    }
});

// Update volunteer status
router.patch('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        
        if (!status || !['Available', 'Busy', 'Unavailable', 'On Mission'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }
        
        const volunteer = await Volunteer.findByIdAndUpdate(
            req.params.id,
            { status, lastActive: Date.now() },
            { new: true }
        ).populate('userId', 'firstName lastName email phone location emergencyContacts createdAt');
        
        if (!volunteer) {
            return res.status(404).json({
                success: false,
                message: 'Volunteer not found'
            });
        }
        
        res.json({
            success: true,
            data: volunteer,
            message: 'Volunteer status updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating volunteer status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update volunteer status',
            error: error.message
        });
    }
});

// Update volunteer profile
router.put('/profile', protect, async (req, res) => {
    try {
        const { 
            firstName, lastName, email, phone, location, emergencyContacts,
            skills, specializations, availability, preferences 
        } = req.body;
        
        // Find volunteer by userId
        const volunteer = await Volunteer.findOne({ userId: req.user.userId });
        
        if (!volunteer) {
            return res.status(404).json({
                success: false,
                message: 'Volunteer profile not found'
            });
        }
        
        // Update user basic info
        if (firstName || lastName || email || phone || location || emergencyContacts) {
            const User = require('../models/User');
            const user = await User.findById(req.user.userId);
            
            if (firstName) user.firstName = firstName;
            if (lastName) user.lastName = lastName;
            if (email) user.email = email;
            if (phone !== undefined) user.phone = phone;
            if (location) user.location = location;
            if (emergencyContacts) user.emergencyContacts = emergencyContacts;
            
            await user.save();
        }
        
        // Update volunteer-specific fields
        if (skills) volunteer.skills = skills;
        if (specializations) volunteer.specializations = specializations;
        if (availability) volunteer.availability = availability;
        if (preferences) volunteer.preferences = preferences;
        
        await volunteer.save();
        
        // Populate user data for response
        const updatedVolunteer = await Volunteer.findById(volunteer._id)
            .populate('userId', 'firstName lastName email phone location emergencyContacts createdAt');
        
        res.json({
            success: true,
            data: updatedVolunteer,
            message: 'Volunteer profile updated successfully'
        });
        
    } catch (error) {
        console.error('Error updating volunteer profile:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update volunteer profile',
            error: error.message
        });
    }
});

// Get volunteer profile (for the logged-in volunteer)
router.get('/profile/me', protect, async (req, res) => {
    try {
        const volunteer = await Volunteer.findOne({ userId: req.user.userId })
            .populate('userId', 'firstName lastName email phone location emergencyContacts createdAt');
        
        if (!volunteer) {
            return res.status(404).json({
                success: false,
                message: 'Volunteer profile not found'
            });
        }
        
        res.json({
            success: true,
            data: volunteer
        });
        
    } catch (error) {
        console.error('Error fetching volunteer profile:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch volunteer profile',
            error: error.message
        });
    }
});

// Delete volunteer
router.delete('/:id', protect, async (req, res) => {
    try {
        const volunteer = await Volunteer.findByIdAndDelete(req.params.id);
        
        if (!volunteer) {
            return res.status(404).json({
                success: false,
                message: 'Volunteer not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Volunteer deleted successfully'
        });
        
    } catch (error) {
        console.error('Error deleting volunteer:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete volunteer',
            error: error.message
        });
    }
});

module.exports = router; 