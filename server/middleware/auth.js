const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'crisisguard_super_secret_key_2024';

// Middleware to protect routes
const protect = async (req, res, next) => {
    try {
        let token;

        // Check for token in headers
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        // Check for token in cookies (alternative method)
        if (!token && req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        // Allow token via query param for EventSource/SSE
        if (!token && req.query && req.query.token) {
            token = req.query.token;
        }

        // Check if token exists
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, JWT_SECRET);
            
            // Check if user still exists
            const user = await User.findById(decoded.userId).select('-password');
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Token is valid but user no longer exists.'
                });
            }

            // Check if user is active
            if (!user.isActive) {
                return res.status(401).json({
                    success: false,
                    message: 'User account is deactivated.'
                });
            }

            // Add user info to request
            req.user = decoded;
            req.userData = user;
            next();

        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token.'
            });
        }

    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Error in authentication middleware.'
        });
    }
};

// Middleware to restrict access to specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. User not authenticated.'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Role '${req.user.role}' is not authorized to access this resource.`
            });
        }

        next();
    };
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }
    next();
};

// Middleware to check if user is volunteer
const isVolunteer = (req, res, next) => {
    if (!req.user || req.user.role !== 'volunteer') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Volunteer privileges required.'
        });
    }
    next();
};

// Middleware to check if user is public user
const isPublicUser = (req, res, next) => {
    if (!req.user || req.user.role !== 'public') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Public user privileges required.'
        });
    }
    next();
};

// Middleware to check if user is admin or volunteer
const isAdminOrVolunteer = (req, res, next) => {
    if (!req.user || !['admin', 'volunteer'].includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin or volunteer privileges required.'
        });
    }
    next();
};

// Middleware to check if user is admin or public user
const isAdminOrPublic = (req, res, next) => {
    if (!req.user || !['admin', 'public'].includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin or public user privileges required.'
        });
    }
    next();
};

// Optional authentication middleware (doesn't block if no token)
const optionalAuth = async (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (req.query && req.query.token) {
            token = req.query.token;
        }

        if (token) {
            try {
                const decoded = jwt.verify(token, JWT_SECRET);
                const user = await User.findById(decoded.userId).select('-password');
                
                if (user && user.isActive) {
                    req.user = decoded;
                    req.userData = user;
                }
            } catch (error) {
                // Token is invalid, but we don't block the request
                console.log('Optional auth: Invalid token');
            }
        }

        next();
    } catch (error) {
        // Continue without authentication
        next();
    }
};

module.exports = {
    protect,
    authorize,
    isAdmin,
    isVolunteer,
    isPublicUser,
    isAdminOrVolunteer,
    isAdminOrPublic,
    optionalAuth
}; 