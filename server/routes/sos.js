const express = require('express');
const { protect } = require('../middleware/auth');
const SOS = require('../models/SOS');
const router = express.Router();

// In-memory set of SSE clients
const sseClients = new Set();

// Helper to broadcast SOS to admins
function broadcastSOS(eventName, payload) {
	const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
	sseClients.forEach(res => res.write(data));
}

// SSE stream for admin
router.get('/stream', protect, async (req, res) => {
	try {
		if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Admins only' });
		res.setHeader('Content-Type', 'text/event-stream');
		res.setHeader('Cache-Control', 'no-cache');
		res.setHeader('Connection', 'keep-alive');
		res.flushHeaders && res.flushHeaders();
		res.write(`event: ping\ndata: ${JSON.stringify({ time: Date.now() })}\n\n`);
		sseClients.add(res);
		req.on('close', () => { sseClients.delete(res); res.end(); });
	} catch (e) { res.end(); }
});

// GET /api/sos - public list (no auth)
router.get('/', async (req, res) => {
	try {
		const { city, status, priority, limit = 50, page = 1 } = req.query;
		const filter = {};
		if (city) filter['location.city'] = city;
		if (status) filter.status = status;
		if (priority) filter.priority = priority;
		const skip = (parseInt(page) - 1) * parseInt(limit);
		const list = await SOS.find(filter).sort({ createdAt: -1 }).limit(parseInt(limit)).skip(skip);
		const total = await SOS.countDocuments(filter);
		res.json({ success: true, count: list.length, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), data: list });
	} catch (e) { res.status(500).json({ success: false, message: 'Error fetching SOS', error: e.message }); }
});

// GET /api/sos/mine - current user's SOS
router.get('/mine', protect, async (req, res) => {
	try {
		const list = await SOS.find({ createdBy: req.user.userId }).sort({ createdAt: -1 });
		res.json({ success: true, count: list.length, data: list });
	} catch (e) { res.status(500).json({ success: false, message: 'Error', error: e.message }); }
});

// POST /api/sos - create SOS
router.post('/', protect, async (req, res) => {
	try {
		const b = req.body;
		const payload = {
			title: b.title,
			description: b.description,
			priority: b.priority || 'High',
			status: 'Open',
			location: {
				address: b.address || '',
				city: b.city || '',
				state: b.state || '',
				zipCode: b.zipCode || '',
				coordinates: { lat: b.lat ? parseFloat(b.lat) : undefined, lng: b.lng ? parseFloat(b.lng) : undefined }
			},
			contact: { phone: b.phone || '', email: b.email || '' },
			createdBy: req.user.userId
		};
		const s = await SOS.create(payload);
		broadcastSOS('sos_created', s);
		res.status(201).json({ success: true, message: 'SOS created', data: s });
	} catch (e) { res.status(500).json({ success: false, message: 'Error creating SOS', error: e.message }); }
});

// PUT /api/sos/:id - update status (admin) or own (owner)
router.put('/:id', protect, async (req, res) => {
	try {
		const s = await SOS.findById(req.params.id);
		if (!s) return res.status(404).json({ success: false, message: 'SOS not found' });
		const isOwner = s.createdBy && s.createdBy.toString() === req.user.userId;
		const isAdmin = req.user.role === 'admin';
		if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not allowed' });
		const b = req.body;
		s.title = b.title ?? s.title;
		s.description = b.description ?? s.description;
		if (b.priority) s.priority = b.priority;
		if (b.status) s.status = b.status;
		if (b.address !== undefined) s.location.address = b.address;
		if (b.city !== undefined) s.location.city = b.city;
		if (b.state !== undefined) s.location.state = b.state;
		if (b.zipCode !== undefined) s.location.zipCode = b.zipCode;
		if (b.lat) s.location.coordinates.lat = parseFloat(b.lat);
		if (b.lng) s.location.coordinates.lng = parseFloat(b.lng);
		if (b.phone !== undefined) s.contact.phone = b.phone;
		if (b.email !== undefined) s.contact.email = b.email;
		await s.save();
		broadcastSOS('sos_updated', s);
		res.json({ success: true, message: 'SOS updated', data: s });
	} catch (e) { res.status(500).json({ success: false, message: 'Error updating SOS', error: e.message }); }
});

// DELETE /api/sos/:id - delete (admin or owner)
router.delete('/:id', protect, async (req, res) => {
	try {
		const s = await SOS.findById(req.params.id);
		if (!s) return res.status(404).json({ success: false, message: 'SOS not found' });
		const isOwner = s.createdBy && s.createdBy.toString() === req.user.userId;
		const isAdmin = req.user.role === 'admin';
		if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not allowed' });
		await SOS.findByIdAndDelete(req.params.id);
		broadcastSOS('sos_deleted', { _id: req.params.id });
		res.json({ success: true, message: 'SOS deleted' });
	} catch (e) { res.status(500).json({ success: false, message: 'Error deleting SOS', error: e.message }); }
});

module.exports = router; 