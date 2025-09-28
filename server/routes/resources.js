const express = require('express');
const multer = require('multer');
const { protect } = require('../middleware/auth');
const Resource = require('../models/Resource');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/resources - public list with filters
router.get('/', async (req, res) => {
    try {
        const { city, category, available, limit = 50, page = 1 } = req.query;
        const filter = { isPublic: true };
        if (city) filter['location.city'] = city;
        if (category) filter.category = category;
        if (available !== undefined) filter.available = available === 'true';
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const list = await Resource.find(filter).sort({ createdAt: -1 }).limit(parseInt(limit)).skip(skip);
        const total = await Resource.countDocuments(filter);
        res.json({ success: true, count: list.length, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), data: list });
    } catch (e) { res.status(500).json({ success: false, message: 'Error fetching resources', error: e.message }); }
});

// GET /api/resources/mine - current user's resources
router.get('/mine', protect, async (req, res) => {
    try {
        const list = await Resource.find({ createdBy: req.user.userId }).sort({ createdAt: -1 });
        res.json({ success: true, count: list.length, data: list });
    } catch (e) { res.status(500).json({ success: false, message: 'Error', error: e.message }); }
});

// POST /api/resources - create
router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        const b = req.body;
        const payload = {
            title: b.title,
            description: b.description,
            category: b.category || 'General',
            quantity: b.quantity ? parseInt(b.quantity) : 1,
            unit: b.unit || '',
            condition: b.condition || 'Good',
            available: b.available !== 'false',
            location: {
                address: b.address || '',
                city: b.city || '',
                state: b.state || '',
                zipCode: b.zipCode || '',
                coordinates: { lat: b.lat ? parseFloat(b.lat) : undefined, lng: b.lng ? parseFloat(b.lng) : undefined }
            },
            contact: { phone: b.phone || '', email: b.email || '' },
            createdBy: req.user.userId,
            isPublic: true
        };
        if (req.file) payload.image = { data: req.file.buffer, contentType: req.file.mimetype, filename: req.file.originalname };
        const r = await Resource.create(payload);
        res.status(201).json({ success: true, message: 'Resource created', data: r });
    } catch (e) { res.status(500).json({ success: false, message: 'Error creating resource', error: e.message }); }
});

// PUT /api/resources/:id - update (owner or admin)
router.put('/:id', protect, upload.single('image'), async (req, res) => {
    try {
        const r = await Resource.findById(req.params.id);
        if (!r) return res.status(404).json({ success: false, message: 'Resource not found' });
        const isOwner = r.createdBy && r.createdBy.toString() === req.user.userId;
        const isAdmin = req.user.role === 'admin';
        if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not allowed' });
        const b = req.body;
        r.title = b.title ?? r.title;
        r.description = b.description ?? r.description;
        r.category = b.category ?? r.category;
        r.quantity = b.quantity ? parseInt(b.quantity) : r.quantity;
        r.unit = b.unit ?? r.unit;
        r.condition = b.condition ?? r.condition;
        if (b.available !== undefined) r.available = b.available === 'true' || b.available === true;
        r.location = r.location || {};
        r.location.address = b.address ?? r.location.address;
        r.location.city = b.city ?? r.location.city;
        r.location.state = b.state ?? r.location.state;
        r.location.zipCode = b.zipCode ?? r.location.zipCode;
        r.location.coordinates = r.location.coordinates || {};
        if (b.lat) r.location.coordinates.lat = parseFloat(b.lat);
        if (b.lng) r.location.coordinates.lng = parseFloat(b.lng);
        r.contact = r.contact || {};
        r.contact.phone = b.phone ?? r.contact.phone;
        r.contact.email = b.email ?? r.contact.email;
        if (req.file) r.image = { data: req.file.buffer, contentType: req.file.mimetype, filename: req.file.originalname };
        await r.save();
        res.json({ success: true, message: 'Resource updated', data: r });
    } catch (e) { res.status(500).json({ success: false, message: 'Error updating resource', error: e.message }); }
});

// DELETE /api/resources/:id - delete (owner or admin)
router.delete('/:id', protect, async (req, res) => {
    try {
        const r = await Resource.findById(req.params.id);
        if (!r) return res.status(404).json({ success: false, message: 'Resource not found' });
        const isOwner = r.createdBy && r.createdBy.toString() === req.user.userId;
        const isAdmin = req.user.role === 'admin';
        if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not allowed' });
        await Resource.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Resource deleted' });
    } catch (e) { res.status(500).json({ success: false, message: 'Error deleting resource', error: e.message }); }
});

module.exports = router; 