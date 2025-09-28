const express = require('express');
const News = require('../models/News');
const newsService = require('../services/newsService');
const { protect } = require('../middleware/auth');
const router = express.Router();

// SSE clients for real-time news updates
const newsSseClients = new Set();

// Broadcast news updates to all connected clients
function broadcastNewsUpdate(eventName, data) {
    const message = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
    newsSseClients.forEach(res => {
        try {
            res.write(message);
        } catch (error) {
            // Remove disconnected clients
            newsSseClients.delete(res);
        }
    });
}

// @route   GET /api/news/stream
// @desc    Server-Sent Events stream for real-time news updates
// @access  Public
router.get('/stream', (req, res) => {
    // Set SSE headers
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Add client to the set
    newsSseClients.add(res);

    // Send initial connection message
    res.write(`event: connected\ndata: ${JSON.stringify({ message: 'Connected to news stream' })}\n\n`);

    // Handle client disconnect
    req.on('close', () => {
        newsSseClients.delete(res);
    });

    // Keep connection alive
    const keepAlive = setInterval(() => {
        res.write(`event: ping\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`);
    }, 30000);

    req.on('close', () => {
        clearInterval(keepAlive);
    });
});

// @route   GET /api/news
// @desc    Get news articles with filters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const {
            category,
            priority,
            isBreaking,
            isDisasterRelated,
            search,
            limit = 20,
            page = 1,
            sortBy = 'publishedAt',
            sortOrder = 'desc'
        } = req.query;

        const filters = {
            category,
            priority,
            isBreaking: isBreaking === 'true',
            isDisasterRelated: isDisasterRelated === 'true',
            search,
            limit: parseInt(limit),
            page: parseInt(page),
            sortBy,
            sortOrder
        };

        const result = await newsService.getNews(filters);

        res.json({
            success: true,
            count: result.news.length,
            total: result.total,
            page: result.page,
            totalPages: result.totalPages,
            hasMore: result.hasMore,
            data: result.news
        });

    } catch (error) {
        console.error('Get news error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching news',
            error: error.message
        });
    }
});

// @route   GET /api/news/breaking
// @desc    Get breaking news
// @access  Public
router.get('/breaking', async (req, res) => {
    try {
        const { limit = 5 } = req.query;
        const breakingNews = await newsService.getBreakingNews(parseInt(limit));

        res.json({
            success: true,
            count: breakingNews.length,
            data: breakingNews
        });

    } catch (error) {
        console.error('Get breaking news error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching breaking news',
            error: error.message
        });
    }
});

// @route   GET /api/news/disaster
// @desc    Get disaster-related news
// @access  Public
router.get('/disaster', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const disasterNews = await newsService.getDisasterNews(parseInt(limit));

        res.json({
            success: true,
            count: disasterNews.length,
            data: disasterNews
        });

    } catch (error) {
        console.error('Get disaster news error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching disaster news',
            error: error.message
        });
    }
});

// @route   GET /api/news/categories
// @desc    Get available news categories
// @access  Public
router.get('/categories', async (req, res) => {
    try {
        const categories = await newsService.getCategories();

        res.json({
            success: true,
            count: categories.length,
            data: categories
        });

    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching categories',
            error: error.message
        });
    }
});

// @route   GET /api/news/:id
// @desc    Get single news article by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const news = await News.findById(id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News article not found'
            });
        }

        // Increment view count
        await newsService.incrementViewCount(id);

        res.json({
            success: true,
            data: news
        });

    } catch (error) {
        console.error('Get news by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching news article',
            error: error.message
        });
    }
});

// @route   POST /api/news/:id/view
// @desc    Increment view count for a news article
// @access  Public
router.post('/:id/view', async (req, res) => {
    try {
        const { id } = req.params;
        const news = await newsService.incrementViewCount(id);

        if (!news) {
            return res.status(404).json({
                success: false,
                message: 'News article not found'
            });
        }

        res.json({
            success: true,
            message: 'View count updated',
            viewCount: news.viewCount
        });

    } catch (error) {
        console.error('Increment view count error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating view count',
            error: error.message
        });
    }
});

// @route   GET /api/news/search/:query
// @desc    Search news articles
// @access  Public
router.get('/search/:query', async (req, res) => {
    try {
        const { query } = req.params;
        const { limit = 20, page = 1 } = req.query;

        const filters = {
            search: query,
            limit: parseInt(limit),
            page: parseInt(page)
        };

        const result = await newsService.getNews(filters);

        res.json({
            success: true,
            count: result.news.length,
            total: result.total,
            page: result.page,
            totalPages: result.totalPages,
            hasMore: result.hasMore,
            query,
            data: result.news
        });

    } catch (error) {
        console.error('Search news error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching news',
            error: error.message
        });
    }
});

// @route   POST /api/news/refresh
// @desc    Manually trigger news refresh (Admin only)
// @access  Private (Admin)
router.post('/refresh', protect, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.'
            });
        }

        // Trigger news fetch
        newsService.fetchLatestNews();

        res.json({
            success: true,
            message: 'News refresh triggered successfully'
        });

    } catch (error) {
        console.error('Refresh news error:', error);
        res.status(500).json({
            success: false,
            message: 'Error refreshing news',
            error: error.message
        });
    }
});

// @route   GET /api/news/stats
// @desc    Get news statistics (Admin only)
// @access  Private (Admin)
router.get('/stats', protect, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.'
            });
        }

        const stats = await News.aggregate([
            {
                $group: {
                    _id: null,
                    totalArticles: { $sum: 1 },
                    breakingNews: {
                        $sum: { $cond: [{ $eq: ['$isBreaking', true] }, 1, 0] }
                    },
                    disasterRelated: {
                        $sum: { $cond: [{ $eq: ['$isDisasterRelated', true] }, 1, 0] }
                    },
                    totalViews: { $sum: '$viewCount' },
                    avgViews: { $avg: '$viewCount' }
                }
            }
        ]);

        const categoryStats = await News.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        const priorityStats = await News.aggregate([
            { $group: { _id: '$priority', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                overview: stats[0] || {
                    totalArticles: 0,
                    breakingNews: 0,
                    disasterRelated: 0,
                    totalViews: 0,
                    avgViews: 0
                },
                categories: categoryStats,
                priorities: priorityStats,
                serviceStatus: newsService.getStatus()
            }
        });

    } catch (error) {
        console.error('Get news stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching news statistics',
            error: error.message
        });
    }
});

// @route   DELETE /api/news/cleanup
// @desc    Clean up old news articles (Admin only)
// @access  Private (Admin)
router.delete('/cleanup', protect, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin role required.'
            });
        }

        const deletedCount = await newsService.cleanupOldNews();

        res.json({
            success: true,
            message: `Cleaned up ${deletedCount} old news articles`,
            deletedCount
        });

    } catch (error) {
        console.error('Cleanup news error:', error);
        res.status(500).json({
            success: false,
            message: 'Error cleaning up old news',
            error: error.message
        });
    }
});

module.exports = router;
