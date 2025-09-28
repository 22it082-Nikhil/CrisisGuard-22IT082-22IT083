const express = require('express');
const multer = require('multer');
const Incident = require('../models/Incident');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Multer memory storage for image upload
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/incidents - public list
router.get('/', async (req, res) => {
    try {
        const { city, status, limit = 50, page = 1, mine } = req.query;
        const filter = { isPublic: true };
        if (city) filter['location.city'] = city;
        if (status) filter.status = status;
        // 'mine' can be handled via protected route alias, but keep simple here
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const list = await Incident.find(filter)
            .populate('createdBy', 'firstName lastName')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(skip);
        res.json({ success: true, count: list.length, data: list });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error fetching incidents', error: e.message });
    }
});

// GET /api/incidents/mine - list current user's incidents
router.get('/mine', protect, async (req, res) => {
    try {
        const list = await Incident.find({ createdBy: req.user.userId }).sort({ createdAt: -1 });
        res.json({ success: true, count: list.length, data: list });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error fetching incidents', error: e.message });
    }
});

// POST /api/incidents - create with optional image
router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        const body = req.body;
        const payload = {
            title: body.title,
            description: body.description,
            type: body.type || 'General',
            status: 'Open',
            location: {
                address: body.address || '',
                city: body.city || '',
                state: body.state || '',
                zipCode: body.zipCode || '',
                coordinates: {
                    lat: body.lat ? parseFloat(body.lat) : undefined,
                    lng: body.lng ? parseFloat(body.lng) : undefined
                }
            },
            createdBy: req.user.userId,
            isPublic: true
        };
        if (req.file) {
            payload.image = { data: req.file.buffer, contentType: req.file.mimetype, filename: req.file.originalname };
        }
        const inc = await Incident.create(payload);
        res.status(201).json({ success: true, message: 'Incident created', data: inc });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error creating incident', error: e.message });
    }
});

// PUT /api/incidents/:id - update (owner only)
router.put('/:id', protect, upload.single('image'), async (req, res) => {
    try {
        const inc = await Incident.findById(req.params.id);
        if (!inc) return res.status(404).json({ success: false, message: 'Incident not found' });
        if (inc.createdBy.toString() !== req.user.userId) return res.status(403).json({ success: false, message: 'Not allowed' });
        const body = req.body;
        inc.title = body.title ?? inc.title;
        inc.description = body.description ?? inc.description;
        inc.type = body.type ?? inc.type;
        if (!inc.location) inc.location = {};
        inc.location.address = body.address ?? inc.location.address;
        inc.location.city = body.city ?? inc.location.city;
        inc.location.state = body.state ?? inc.location.state;
        inc.location.zipCode = body.zipCode ?? inc.location.zipCode;
        if (!inc.location.coordinates) inc.location.coordinates = {};
        if (body.lat) inc.location.coordinates.lat = parseFloat(body.lat);
        if (body.lng) inc.location.coordinates.lng = parseFloat(body.lng);
        if (req.file) {
            inc.image = { data: req.file.buffer, contentType: req.file.mimetype, filename: req.file.originalname };
        }
        await inc.save();
        res.json({ success: true, message: 'Incident updated', data: inc });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error updating incident', error: e.message });
    }
});

// DELETE /api/incidents/:id - delete (owner or admin)
router.delete('/:id', protect, async (req, res) => {
    try {
        const inc = await Incident.findById(req.params.id);
        if (!inc) return res.status(404).json({ success: false, message: 'Incident not found' });
        const isOwner = inc.createdBy && inc.createdBy.toString() === req.user.userId;
        const isAdmin = req.user.role === 'admin';
        if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not allowed' });
        await Incident.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Incident deleted' });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Error deleting incident', error: e.message });
    }
});

module.exports = router; 