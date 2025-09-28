const express = require('express');
const router = express.Router();

// --- SSE Setup for Live Updates ---
let clients = [];

const sendSse = (data, eventName) => {
    clients.forEach(client => 
        client.res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`)
    );
};

router.get('/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientId = Date.now();
    const newClient = { id: clientId, res };
    clients.push(newClient);

    req.on('close', () => {
        clients = clients.filter(client => client.id !== clientId);
    });
});
const EmergencyContact = require('../models/EmergencyContact');

// @desc    Get all emergency contacts
// @route   GET /api/emergency-contacts
// @access  Public (for now, will be admin-only)
router.get('/', async (req, res) => {
    try {
        const contacts = await EmergencyContact.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: contacts.length, data: contacts });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @desc    Add an emergency contact
// @route   POST /api/emergency-contacts
// @access  Private (Admin)
router.post('/', async (req, res) => {
    try {
        const contact = await EmergencyContact.create(req.body);
        sendSse(contact, 'contact_created');
        res.status(201).json({ success: true, data: contact });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @desc    Delete an emergency contact
// @route   DELETE /api/emergency-contacts/:id
// @access  Private (Admin)
router.delete('/:id', async (req, res) => {
    try {
        const contact = await EmergencyContact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact not found' });
        }

        await contact.deleteOne();
        sendSse({ id: req.params.id }, 'contact_deleted');

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @desc    Update an emergency contact
// @route   PUT /api/emergency-contacts/:id
// @access  Private (Admin)
router.put('/:id', async (req, res) => {
    try {
        let contact = await EmergencyContact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact not found' });
        }

        contact = await EmergencyContact.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: contact });
        sendSse(contact, 'contact_updated');
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

module.exports = router;
