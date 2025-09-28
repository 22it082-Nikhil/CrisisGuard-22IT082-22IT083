const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Volunteer = require('../models/Volunteer');
const router = express.Router();

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'crisisguard_super_secret_key_2024';

// Helper function to generate JWT token
const generateToken = (userId, role) => {
    return jwt.sign(
        { userId, role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
    try {
        const { firstName = '', lastName = '', fullName = '', email, password, phone = '', role = 'public', location = {} } = req.body;

        // If only fullName provided, split into first/last fallback
        let fName = firstName;
        let lName = lastName;
        if ((!firstName || !lastName) && fullName) {
            const parts = fullName.trim().split(' ');
            fName = parts.shift() || '';
            lName = parts.join(' ') || '';
        }
        if (!fName || !lName) {
            // Minimal acceptable defaults
            fName = fName || 'User';
            lName = lName || 'Account';
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Create new user
        const user = new User({
            firstName: fName,
            lastName: lName,
            email,
            password,
            phone,
            role: role || 'public',
            location
        });

        await user.save();

        // If user is a volunteer, create volunteer profile
        if (role === 'volunteer') {
            const volunteer = new Volunteer({
                userId: user._id,
                skills: [],
                availability: {
                    isAvailable: true,
                    schedule: [],
                    emergencyAvailability: true
                },
                performance: {
                    rating: 0,
                    totalTasks: 0,
                    completedTasks: 0,
                    declinedTasks: 0,
                    totalHours: 0,
                    averageResponseTime: 0
                },
                specializations: [],
                training: [],
                emergencyContacts: [],
                preferences: {
                    maxDistance: 50,
                    preferredTaskTypes: [],
                    maxHoursPerWeek: 20
                },
                status: 'Available'
            });
            await volunteer.save();
        }

        // Generate token
        const token = generateToken(user._id, user.role);

        // Remove password from response
        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: userResponse
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering user',
            error: error.message
        });
    }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated'
            });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Update last login
        user.lastLogin = Date.now();
        await user.save();

        // Generate token
        const token = generateToken(user._id, user.role);

        // Remove password from response
        const userResponse = user.toObject();
        delete userResponse.password;

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: userResponse
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during login',
            error: error.message
        });
    }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', require('../middleware/auth').protect, async (req, res) => {
    try {
        // This route will be protected by middleware
        // req.user will contain the decoded JWT payload
        const user = await User.findById(req.user.userId).select('-password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // If user is a volunteer, include volunteer profile
        let volunteerProfile = null;
        if (user.role === 'volunteer') {
            volunteerProfile = await Volunteer.findOne({ userId: user._id });
        }

        res.json({
            success: true,
            user,
            volunteerProfile
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
});

// @route   POST /api/auth/refresh
// @desc    Refresh JWT token
// @access  Private
router.post('/refresh', async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Token is required'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Check if user still exists
        const user = await User.findById(decoded.userId);
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'User not found or inactive'
            });
        }

        // Generate new token
        const newToken = generateToken(user._id, user.role);

        res.json({
            success: true,
            message: 'Token refreshed successfully',
            token: newToken
        });

    } catch (error) {
        console.error('Token refresh error:', error);
        res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
});

// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post('/logout', async (req, res) => {
    try {
        // In a stateless JWT system, logout is handled client-side
        // This endpoint can be used for logging purposes or future features
        
        res.json({
            success: true,
            message: 'Logout successful'
        });

    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during logout',
            error: error.message
        });
    }
});

module.exports = router; 