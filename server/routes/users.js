const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

// GET /api/users/me - alias to auth/me (kept minimal)
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, user });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error', error: e.message });
    }
});

// PUT /api/users/me - update current user's profile
router.put('/me', protect, async (req, res) => {
    try {
        const allowed = ['firstName','lastName','phone','location','emergencyContacts','profilePicture'];
        const updates = {};
        for (const key of allowed) {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        }
        const user = await User.findByIdAndUpdate(req.user.userId, updates, { new: true }).select('-password');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, message: 'Profile updated', user });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error updating profile', error: e.message });
    }
});

// ADMIN: GET /api/users - list all non-admin users
router.get('/', protect, async (req, res) => {
    try {
        if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Admins only' });
        const { role = '', search = '', limit = 100, page = 1 } = req.query;
        const filter = { role: { $in: ['public','volunteer'] } };
        if (role && (role === 'public' || role === 'volunteer')) filter.role = role;
        if (search) {
            const q = new RegExp(search, 'i');
            filter.$or = [
                { firstName: q },
                { lastName: q },
                { email: q },
                { phone: q },
                { 'location.city': q },
                { 'location.state': q }
            ];
        }
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).limit(parseInt(limit)).skip(skip);
        const total = await User.countDocuments(filter);
        res.json({ success: true, count: users.length, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), data: users });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error fetching users', error: e.message });
    }
});

module.exports = router; 