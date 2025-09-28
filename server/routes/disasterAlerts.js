// In /server/routes/disasterAlerts.js
const express = require('express');
const router = express.Router();
const disasterService = require('../services/disasterService');
const axios = require('axios');

// CORS is already handled at the server level

// Get all active disaster alerts with optional filtering
router.get('/', async (req, res) => {
    try {
        console.log('Fetching disaster alerts with query:', req.query);
        
        // Get alerts from the service with pagination
        const result = disasterService.getAlerts({
            category: req.query.category,
            severity: req.query.severity,
            limit: req.query.limit || 12, // Default to 12 items per page
            page: req.query.page || 1,
            search: req.query.search
        });
        
        console.log(`Found ${result.data.length} alerts`);
        
        // Get the list of data sources and their status
        const sources = disasterService.getSources();
        
        // Add connection status for each source
        const sourcesWithStatus = sources.map(source => ({
            ...source,
            connected: true, // Assume connected by default
            lastUpdated: new Date().toISOString()
        }));
        
        console.log('Sending sources data:', sourcesWithStatus);
        
        // Return the alerts in the expected format
        res.json({
            success: true,
            data: result.data, // The array of alerts
            pagination: result.pagination, // Include pagination info
            sources: sourcesWithStatus, // Include data sources information
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error in /disaster-alerts route:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch disaster alerts',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined,
            timestamp: new Date().toISOString()
        });
    }
});

// Get available categories (handle both with and without trailing slash)
router.get(['/categories', '/categories/'], (req, res) => {
    try {
        const categories = disasterService.getCategories();
        res.json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error('Error getting categories:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories'
        });
    }
});

// Get disaster alert by ID
router.get('/:id', async (req, res) => {
    try {
        // Get all alerts and find the one with matching ID
        const result = disasterService.getAlerts();
        const alert = result.data.find(a => a.id === req.params.id);
        
        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }
        
        res.json({
            success: true,
            data: alert
        });
    } catch (error) {
        console.error('Error getting disaster alert:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch disaster alert',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// SSE endpoint for real-time updates
router.get('/stream', (req, res) => {
    // Set headers for SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    // Send initial data
    const sendEvent = (data) => {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
    };
    
    // Send initial data
    sendEvent({
        type: 'INIT',
        data: disasterService.getAlerts()
    });
    
    // Send periodic updates
    const interval = setInterval(() => {
        sendEvent({
            type: 'UPDATE',
            data: disasterService.getAlerts()
        });
    }, 300000); // Update every 5 minutes
    
    // Clean up on client disconnect
    req.on('close', () => {
        clearInterval(interval);
        res.end();
    });
});

// Get alerts by type (e.g., /type/EQ for earthquakes)
router.get('/type/:type', async (req, res) => {
    try {
        const type = req.params.type.toUpperCase();
        const alerts = disasterService.getAlerts().filter(
            alert => alert.eventType === type
        );
        
        res.json({
            success: true,
            count: alerts.length,
            data: alerts
        });
    } catch (error) {
        console.error('Error filtering alerts by type:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to filter alerts by type',
            error: error.message
        });
    }
});

// Test endpoint to verify API connectivity
router.get('/test', async (req, res) => {
    try {
        const response = await axios.get('https://www.gdacs.org/gdacsapi/api/Events/geteventdata', {
            params: {
                limit: 1
            },
            headers: {
                'User-Agent': 'CrisisGuard/1.0',
                'Accept': 'application/json'
            }
        });
        res.json({
            success: true,
            status: 'Connected to GDACS API',
            data: {
                status: response.status,
                data: response.data ? 'Data received' : 'No data'
            }
        });
    } catch (error) {
        console.error('GDACS API test failed:', error.message);
        res.status(500).json({
            success: false,
            status: 'Connection to GDACS API failed',
            error: error.message
        });
    }
});

// Health check endpoint
router.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'operational',
        timestamp: new Date().toISOString(),
        alertsCount: disasterService.getAlerts().length
    });
});

module.exports = router;