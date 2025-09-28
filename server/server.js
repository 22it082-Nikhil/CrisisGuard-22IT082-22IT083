const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Import disaster service
const disasterService = require('./services/disasterService');

const app = express();

// CORS configuration
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            'http://localhost:5050',
            'http://127.0.0.1:5050'
        ];
        
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
        'Cache-Control',
        'Pragma',
        'Expires'
    ],
    credentials: true,
    optionsSuccessStatus: 200,
    preflightContinue: false,
    maxAge: 600 // 10 minutes
};

// Enable pre-flight across-the-board
app.options('*', cors(corsOptions));

// Apply CORS middleware
app.use(cors(corsOptions));

// Log all requests for debugging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} from ${req.ip}`);
    console.log('Headers:', req.headers);
    next();
});

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Database connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crisisguard';
mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log(`✅ MongoDB connected: ${mongoUri}`))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const disasterRoutes = require('./routes/disasters');
const shelterRoutes = require('./routes/shelters');
const incidentRoutes = require('./routes/incidents');
const sosRoutes = require('./routes/sos');
const resourceRoutes = require('./routes/resources');
const volunteerRoutes = require('./routes/volunteers');
const taskRoutes = require('./routes/tasks');
const donationRoutes = require('./routes/donations');
const disasterAlertRoutes = require('./routes/disasterAlerts');
const emergencyContactRoutes = require('./routes/emergencyContacts');
const paymentRoutes = require('./routes/payments');
const bankDetailsRoutes = require('./routes/bankDetails');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/disasters', disasterRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/disaster-alerts', disasterAlertRoutes);
app.use('/api/emergency-contacts', emergencyContactRoutes);
app.use('/api', paymentRoutes); // Payment related routes
app.use('/api/bank-details', bankDetailsRoutes); // Bank details management

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'CrisisGuard API is running',
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// 404 handler (generic catch-all)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.PORT || 5050;

app.listen(PORT, async () => {
    console.log(`🚀 CrisisGuard Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    
    // Initialize disaster alert service
    try {
        await disasterService.initialize();
        console.log('✅ Disaster alert service initialized');
    } catch (error) {
        console.error('❌ Failed to initialize disaster alert service:', error.message);
    }
}); 