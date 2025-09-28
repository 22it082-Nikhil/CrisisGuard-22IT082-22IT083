# 📰 Live News Feature Setup Guide

## Overview
The Live News feature has been successfully integrated into the CrisisGuard Public Dashboard. This feature provides real-time news updates from around the world with automatic categorization and disaster-related news filtering.

## ✅ What's Been Implemented

### Backend Features
- **News Model**: Comprehensive MongoDB schema for news articles
- **News Service**: Automated news fetching from NewsAPI with cron scheduling
- **API Routes**: Complete REST API for news management
- **Real-time Updates**: Server-Sent Events (SSE) for live news streaming
- **Caching**: Efficient news storage and retrieval
- **Categorization**: Automatic disaster-related news detection

### Frontend Features
- **PublicNews Component**: Modern, responsive news interface
- **Real-time Updates**: Live news streaming without page refresh
- **Advanced Filtering**: Category, priority, breaking news, and disaster filters
- **Search Functionality**: Full-text search across news articles
- **Responsive Design**: Mobile-optimized interface
- **Breaking News Banner**: Prominent display for urgent news

## 🚀 Setup Instructions

### 1. Get News API Key
1. Visit [NewsAPI.org](https://newsapi.org/)
2. Sign up for a free account
3. Get your API key from the dashboard
4. Free tier provides 1000 requests/day

### 2. Configure Environment Variables
Add to your `server/.env` file:
```env
# News API Configuration
NEWS_API_KEY=your_news_api_key_here
```

### 3. Start the Application
```bash
# Start backend server
cd server
npm start

# Start frontend (in new terminal)
cd client
npm start
```

### 4. Access the News Feature
1. Login to the Public Dashboard
2. Click on "Live News" in the sidebar or dashboard
3. Enjoy real-time news updates!

## 🎯 Features Overview

### Real-time News Updates
- **Automatic Fetching**: News updates every 15 minutes
- **Live Streaming**: Real-time updates via Server-Sent Events
- **Breaking News**: Immediate alerts for urgent news
- **Disaster Detection**: Automatic categorization of disaster-related news

### Advanced Filtering
- **Categories**: General, Business, Health, Science, Technology, etc.
- **Priority Levels**: Critical, High, Medium, Low
- **Breaking News**: Filter for urgent news only
- **Disaster News**: Filter for disaster-related content
- **Search**: Full-text search across titles and descriptions

### User Experience
- **Responsive Design**: Works on all device sizes
- **Modern UI**: Clean, professional interface
- **Loading States**: Smooth loading indicators
- **Error Handling**: Graceful error management
- **External Links**: Direct access to original news sources

## 📊 API Endpoints

### Public Endpoints
- `GET /api/news` - Get news with filters
- `GET /api/news/breaking` - Get breaking news
- `GET /api/news/disaster` - Get disaster-related news
- `GET /api/news/categories` - Get available categories
- `GET /api/news/:id` - Get single news article
- `GET /api/news/search/:query` - Search news
- `GET /api/news/stream` - SSE stream for real-time updates

### Admin Endpoints
- `POST /api/news/refresh` - Manually trigger news refresh
- `GET /api/news/stats` - Get news statistics
- `DELETE /api/news/cleanup` - Clean up old news

## 🔧 Configuration Options

### News Service Settings
- **Fetch Interval**: 15 minutes (configurable)
- **Articles per Category**: 20 articles
- **Cache Duration**: 7 days
- **Rate Limiting**: Built-in delays between API calls

### Customization
- **Categories**: Modify in `server/models/News.js`
- **Priority Detection**: Update keywords in `server/services/newsService.js`
- **UI Styling**: Customize in `client/src/components/PublicNews.css`

## 🛠️ Troubleshooting

### Common Issues

1. **No News Loading**
   - Check if NEWS_API_KEY is set correctly
   - Verify NewsAPI account is active
   - Check server logs for API errors

2. **Real-time Updates Not Working**
   - Ensure SSE endpoint is accessible
   - Check browser console for connection errors
   - Verify CORS settings

3. **Performance Issues**
   - Monitor API rate limits
   - Check database indexes
   - Consider reducing fetch frequency

### Debug Mode
Enable debug logging by setting:
```env
NODE_ENV=development
```

## 📈 Future Enhancements

### Planned Features
- **Push Notifications**: Browser notifications for breaking news
- **News Categories**: Custom category management
- **User Preferences**: Personalized news feeds
- **Offline Support**: Service worker for offline reading
- **Analytics**: News engagement tracking

### Integration Opportunities
- **Social Media**: Share news articles
- **Email Alerts**: Email notifications for critical news
- **Mobile App**: React Native integration
- **AI Integration**: Smart news summarization

## 🔒 Security Considerations

- **API Key Protection**: Store securely in environment variables
- **Rate Limiting**: Built-in protection against abuse
- **Input Validation**: All inputs are validated
- **CORS Configuration**: Properly configured for security

## 📝 Maintenance

### Regular Tasks
- **Monitor API Usage**: Check NewsAPI quota
- **Clean Old News**: Automatic cleanup after 7 days
- **Update Keywords**: Refresh disaster detection keywords
- **Performance Monitoring**: Monitor response times

### Backup Strategy
- **Database Backups**: Regular MongoDB backups
- **API Key Rotation**: Rotate API keys periodically
- **Configuration Backup**: Keep .env files secure

## 🎉 Success!

The Live News feature is now fully integrated and ready to use! Users can stay informed with real-time news updates directly within the CrisisGuard platform, enhancing the disaster management and community response capabilities.

For any issues or questions, check the server logs and browser console for detailed error messages.
