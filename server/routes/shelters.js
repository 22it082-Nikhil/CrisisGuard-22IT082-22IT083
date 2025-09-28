const express = require('express');
const Shelter = require('../models/Shelter');
const { protect, isAdmin } = require('../middleware/auth');
const router = express.Router();

// GET /api/shelters - public list with filters
router.get('/', async (req, res) => {
    try {
        const { city, state, status, limit = 50, page = 1 } = req.query;
        const filter = { isPublic: true };
        if (city) filter['location.city'] = city;
        if (state) filter['location.state'] = state;
        if (status) filter.status = status;
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const list = await Shelter.find(filter)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);
        const total = await Shelter.countDocuments(filter);
        res.json({ success: true, count: list.length, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), data: list });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error fetching shelters', error: e.message });
    }
});

// GET /api/shelters/:id - public get if isPublic
router.get('/:id', async (req, res) => {
    try {
        const s = await Shelter.findById(req.params.id);
        if (!s) return res.status(404).json({ success: false, message: 'Shelter not found' });
        if (!s.isPublic) return res.status(403).json({ success: false, message: 'Shelter is not public' });
        res.json({ success: true, data: s });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error fetching shelter', error: e.message });
    }
});

// POST /api/shelters - admin create
router.post('/', protect, isAdmin, async (req, res) => {
    try {
        const payload = { ...req.body, createdBy: req.user.userId };
        const s = await Shelter.create(payload);
        res.status(201).json({ success: true, message: 'Shelter created', data: s });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error creating shelter', error: e.message });
    }
});

// PUT /api/shelters/:id - admin update
router.put('/:id', protect, isAdmin, async (req, res) => {
    try {
        const s = await Shelter.findById(req.params.id);
        if (!s) return res.status(404).json({ success: false, message: 'Shelter not found' });
        Object.assign(s, req.body, { updatedBy: req.user.userId });
        await s.save();
        res.json({ success: true, message: 'Shelter updated', data: s });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error updating shelter', error: e.message });
    }
});

// DELETE /api/shelters/:id - admin delete
router.delete('/:id', protect, isAdmin, async (req, res) => {
    try {
        const s = await Shelter.findById(req.params.id);
        if (!s) return res.status(404).json({ success: false, message: 'Shelter not found' });
        await Shelter.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Shelter deleted' });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error deleting shelter', error: e.message });
    }
});

module.exports = router; 