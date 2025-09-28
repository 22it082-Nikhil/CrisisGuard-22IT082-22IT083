// Simple test script to verify news service functionality
const newsService = require('./server/services/newsService');

console.log('🧪 Testing News Service...');

// Test service initialization
newsService.initialize()
    .then(() => {
        console.log('✅ News Service initialized successfully');
        
        // Test getting news
        return newsService.getNews({ limit: 5 });
    })
    .then(result => {
        console.log('✅ News fetch test passed');
        console.log(`📊 Found ${result.news.length} news articles`);
        
        // Test getting categories
        return newsService.getCategories();
    })
    .then(categories => {
        console.log('✅ Categories fetch test passed');
        console.log(`📂 Available categories: ${categories.join(', ')}`);
        
        console.log('🎉 All tests passed! News service is working correctly.');
        process.exit(0);
    })
    .catch(error => {
        console.error('❌ Test failed:', error.message);
        console.log('💡 Make sure to set NEWS_API_KEY in your environment variables');
        process.exit(1);
    });
