const express = require('express');
const Disaster = require('../models/Disaster');
const { protect, isAdmin, isAdminOrPublic } = require('../middleware/auth');
const router = express.Router();

// SSE clients set and broadcaster for live disaster updates
const disasterSseClients = new Set();
function broadcastDisaster(eventName, payload) {
	const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
	disasterSseClients.forEach(res => res.write(data));
}

// @route   GET /api/disasters
// @desc    Get all disasters (public)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { status, type, severity, limit = 20, page = 1 } = req.query;
        
        // Build filter
        const filter = { isPublic: true };
        if (status) filter.status = status;
        if (type) filter.type = type;
        if (severity) filter.severity = severity;

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const disasters = await Disaster.find(filter)
            .populate('createdBy', 'firstName lastName')
            .sort({ 'timeline.startDate': -1 })
            .limit(parseInt(limit))
            .skip(skip);

        const total = await Disaster.countDocuments(filter);

        res.json({
            success: true,
            count: disasters.length,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
            data: disasters
        });

    } catch (error) {
        console.error('Get disasters error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching disasters',
            error: error.message
        });
    }
});

// Live updates stream for disasters (public SSE)
router.get('/stream', (req, res) => {
	try {
		res.setHeader('Content-Type', 'text/event-stream');
		res.setHeader('Cache-Control', 'no-cache');
		res.setHeader('Connection', 'keep-alive');
		res.flushHeaders && res.flushHeaders();
		res.write(`event: ping\ndata: ${JSON.stringify({ time: Date.now() })}\n\n`);
		disasterSseClients.add(res);
		req.on('close', () => { disasterSseClients.delete(res); res.end(); });
	} catch { res.end(); }
});

// @route   GET /api/disasters/:id
// @desc    Get single disaster by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const disaster = await Disaster.findById(req.params.id)
            .populate('createdBy', 'firstName lastName')
            .populate('updatedBy', 'firstName lastName');

        if (!disaster) {
            return res.status(404).json({ success: false, message: 'Disaster not found' });
        }

        if (!disaster.isPublic) {
            return res.status(403).json({ success: false, message: 'Access denied. Disaster is not public.' });
        }

        res.json({ success: true, data: disaster });

    } catch (error) {
        console.error('Get disaster error:', error);
        res.status(500).json({ success: false, message: 'Error fetching disaster', error: error.message });
    }
});

// @route   POST /api/disasters
// @desc    Create new disaster
// @access  Private (Admin only)
router.post('/', protect, isAdmin, async (req, res) => {
    try {
        const disaster = new Disaster({ ...req.body, createdBy: req.user.userId });
        await disaster.save();
        const populatedDisaster = await Disaster.findById(disaster._id)
            .populate('createdBy', 'firstName lastName');
        // Broadcast create event
        broadcastDisaster('disaster_created', populatedDisaster);
        res.status(201).json({ success: true, message: 'Disaster created successfully', data: populatedDisaster });
    } catch (error) {
        console.error('Create disaster error:', error);
        res.status(500).json({ success: false, message: 'Error creating disaster', error: error.message });
    }
});

// @route   PUT /api/disasters/:id
// @desc    Update disaster
// @access  Private (Admin only)
router.put('/:id', protect, isAdmin, async (req, res) => {
    try {
        const disaster = await Disaster.findById(req.params.id);
        if (!disaster) return res.status(404).json({ success: false, message: 'Disaster not found' });
        // Update disaster
        Object.assign(disaster, req.body, { updatedBy: req.user.userId });
        await disaster.save();
        const updatedDisaster = await Disaster.findById(disaster._id)
            .populate('createdBy', 'firstName lastName')
            .populate('updatedBy', 'firstName lastName');
        // Broadcast update event
        broadcastDisaster('disaster_updated', updatedDisaster);
        res.json({ success: true, message: 'Disaster updated successfully', data: updatedDisaster });
    } catch (error) {
        console.error('Update disaster error:', error);
        res.status(500).json({ success: false, message: 'Error updating disaster', error: error.message });
    }
});

// @route   DELETE /api/disasters/:id
// @desc    Delete disaster
// @access  Private (Admin only)
router.delete('/:id', protect, isAdmin, async (req, res) => {
    try {
        const disaster = await Disaster.findById(req.params.id);
        if (!disaster) return res.status(404).json({ success: false, message: 'Disaster not found' });
        await Disaster.findByIdAndDelete(req.params.id);
        // Broadcast delete event
        broadcastDisaster('disaster_deleted', { _id: req.params.id });
        res.json({ success: true, message: 'Disaster deleted successfully' });
    } catch (error) {
        console.error('Delete disaster error:', error);
        res.status(500).json({ success: false, message: 'Error deleting disaster', error: error.message });
    }
});

// @route   PATCH /api/disasters/:id/status
// @desc    Update disaster status
// @access  Private (Admin only)
router.patch('/:id/status', protect, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        if (!status) return res.status(400).json({ success: false, message: 'Status is required' });
        const disaster = await Disaster.findById(req.params.id);
        if (!disaster) return res.status(404).json({ success: false, message: 'Disaster not found' });
        await disaster.updateStatus(status, req.user.userId);
        const updatedDisaster = await Disaster.findById(disaster._id)
            .populate('createdBy', 'firstName lastName')
            .populate('updatedBy', 'firstName lastName');
        // Broadcast update event
        broadcastDisaster('disaster_updated', updatedDisaster);
        res.json({ success: true, message: 'Disaster status updated successfully', data: updatedDisaster });
    } catch (error) {
        console.error('Update disaster status error:', error);
        res.status(500).json({ success: false, message: 'Error updating disaster status', error: error.message });
    }
});

// @route   GET /api/disasters/nearby
// @desc    Get disasters near a location
// @access  Public
router.get('/nearby', async (req, res) => {
    try {
        const { lat, lng, radius = 50 } = req.query; // radius in miles
        if (!lat || !lng) return res.status(400).json({ success: false, message: 'Latitude and longitude are required' });
        const disasters = await Disaster.find({
            isPublic: true,
            status: { $ne: 'Resolved' },
            'location.coordinates': {
                $near: {
                    $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
                    $maxDistance: parseFloat(radius) * 1609.34 // miles->meters
                }
            }
        })
        .populate('createdBy', 'firstName lastName')
        .sort({ 'timeline.startDate': -1 })
        .limit(20);
        res.json({ success: true, count: disasters.length, data: disasters });
    } catch (error) {
        console.error('Get nearby disasters error:', error);
        res.status(500).json({ success: false, message: 'Error fetching nearby disasters', error: error.message });
    }
});

module.exports = router; 