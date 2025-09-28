const axios = require('axios');
const News = require('../models/News');
const cron = require('node-cron');

class NewsService {
    constructor() {
        this.apiKey = process.env.NEWS_API_KEY || 'your_news_api_key_here';
        this.baseUrl = 'https://newsapi.org/v2';
        this.isRunning = false;
        this.lastFetchTime = null;
        this.fetchInterval = 15; // minutes
    }

    // Initialize the news service
    async initialize() {
        console.log('📰 Initializing News Service...');
        
        // Start the scheduled job to fetch news every 15 minutes
        cron.schedule('*/15 * * * *', async () => {
            await this.fetchLatestNews();
        });

        // Fetch initial news
        await this.fetchLatestNews();
        
        console.log('✅ News Service initialized successfully');
    }

    // Fetch latest news from NewsAPI
    async fetchLatestNews() {
        if (this.isRunning) {
            console.log('⏳ News fetch already in progress, skipping...');
            return;
        }

        this.isRunning = true;
        console.log('🔄 Fetching latest news...');

        try {
            const categories = [
                'general', 'business', 'health', 'science', 'technology', 
                'sports', 'entertainment', 'world', 'politics', 'environment'
            ];

            for (const category of categories) {
                await this.fetchNewsByCategory(category);
                // Add delay between requests to respect rate limits
                await this.delay(1000);
            }

            this.lastFetchTime = new Date();
            console.log('✅ News fetch completed successfully');

        } catch (error) {
            console.error('❌ Error fetching news:', error.message);
        } finally {
            this.isRunning = false;
        }
    }

    // Fetch news by category
    async fetchNewsByCategory(category) {
        try {
            const response = await axios.get(`${this.baseUrl}/top-headlines`, {
                params: {
                    category: category,
                    country: 'us',
                    pageSize: 20,
                    apiKey: this.apiKey
                },
                timeout: 10000
            });

            if (response.data.status === 'ok' && response.data.articles) {
                await this.processNewsArticles(response.data.articles, category);
            }

        } catch (error) {
            console.error(`❌ Error fetching ${category} news:`, error.message);
        }
    }

    // Process and save news articles
    async processNewsArticles(articles, category) {
        let savedCount = 0;
        let skippedCount = 0;

        for (const article of articles) {
            try {
                // Check if article already exists
                const existingArticle = await News.findOne({
                    url: article.url,
                    publishedAt: new Date(article.publishedAt)
                });

                if (existingArticle) {
                    skippedCount++;
                    continue;
                }

                // Map category to our enum values
                const mappedCategory = this.mapCategory(category);

                // Create news article
                const newsArticle = new News({
                    title: article.title || 'No title',
                    description: article.description || 'No description',
                    content: article.content || '',
                    url: article.url,
                    urlToImage: article.urlToImage || '',
                    source: {
                        id: article.source?.id || '',
                        name: article.source?.name || 'Unknown Source'
                    },
                    author: article.author || '',
                    publishedAt: new Date(article.publishedAt),
                    category: mappedCategory,
                    priority: this.determinePriority(article.title, article.description),
                    language: 'en',
                    country: 'us',
                    isBreaking: this.isBreakingNews(article.title, article.description),
                    isActive: true
                });

                await newsArticle.save();
                savedCount++;

            } catch (error) {
                console.error('❌ Error processing article:', error.message);
                skippedCount++;
            }
        }

        console.log(`📊 ${category} news: ${savedCount} saved, ${skippedCount} skipped`);
    }

    // Map API category to our enum
    mapCategory(apiCategory) {
        const categoryMap = {
            'general': 'General',
            'business': 'Business',
            'entertainment': 'Entertainment',
            'health': 'Health',
            'science': 'Science',
            'sports': 'Sports',
            'technology': 'Technology',
            'world': 'World',
            'politics': 'Politics',
            'environment': 'Environment'
        };
        return categoryMap[apiCategory] || 'General';
    }

    // Determine priority based on content
    determinePriority(title, description) {
        const text = `${title} ${description}`.toLowerCase();
        
        const criticalKeywords = [
            'breaking', 'urgent', 'emergency', 'crisis', 'disaster',
            'evacuation', 'warning', 'alert', 'immediate'
        ];
        
        const highKeywords = [
            'important', 'significant', 'major', 'serious', 'critical',
            'severe', 'extreme', 'dangerous'
        ];

        if (criticalKeywords.some(keyword => text.includes(keyword))) {
            return 'Critical';
        }
        
        if (highKeywords.some(keyword => text.includes(keyword))) {
            return 'High';
        }

        return 'Medium';
    }

    // Check if news is breaking
    isBreakingNews(title, description) {
        const text = `${title} ${description}`.toLowerCase();
        const breakingKeywords = [
            'breaking', 'urgent', 'just in', 'developing', 'live',
            'emergency', 'crisis', 'alert'
        ];
        
        return breakingKeywords.some(keyword => text.includes(keyword));
    }

    // Get news with filters
    async getNews(filters = {}) {
        const {
            category,
            priority,
            isBreaking,
            isDisasterRelated,
            limit = 20,
            page = 1,
            search,
            sortBy = 'publishedAt',
            sortOrder = 'desc'
        } = filters;

        const query = { isActive: true };

        if (category) query.category = category;
        if (priority) query.priority = priority;
        if (isBreaking !== undefined) query.isBreaking = isBreaking;
        if (isDisasterRelated !== undefined) query.isDisasterRelated = isDisasterRelated;

        if (search) {
            query.$text = { $search: search };
        }

        const skip = (page - 1) * limit;
        const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

        const [news, total] = await Promise.all([
            News.find(query)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),
            News.countDocuments(query)
        ]);

        return {
            news,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            hasMore: page < Math.ceil(total / limit)
        };
    }

    // Get breaking news
    async getBreakingNews(limit = 5) {
        return await News.find({
            isActive: true,
            isBreaking: true
        })
        .sort({ publishedAt: -1 })
        .limit(limit)
        .lean();
    }

    // Get disaster-related news
    async getDisasterNews(limit = 10) {
        return await News.find({
            isActive: true,
            isDisasterRelated: true
        })
        .sort({ publishedAt: -1 })
        .limit(limit)
        .lean();
    }

    // Get news categories
    async getCategories() {
        return await News.distinct('category', { isActive: true });
    }

    // Increment view count
    async incrementViewCount(newsId) {
        return await News.findByIdAndUpdate(
            newsId,
            { $inc: { viewCount: 1 } },
            { new: true }
        );
    }

    // Clean up old news (older than 7 days)
    async cleanupOldNews() {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const result = await News.deleteMany({
            publishedAt: { $lt: sevenDaysAgo },
            isBreaking: false
        });

        console.log(`🧹 Cleaned up ${result.deletedCount} old news articles`);
        return result.deletedCount;
    }

    // Utility function for delays
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Get service status
    getStatus() {
        return {
            isRunning: this.isRunning,
            lastFetchTime: this.lastFetchTime,
            fetchInterval: this.fetchInterval
        };
    }
}

module.exports = new NewsService();
