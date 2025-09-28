const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'News title is required'],
        trim: true,
        maxlength: [500, 'Title cannot exceed 500 characters']
    },
    description: {
        type: String,
        required: [true, 'News description is required'],
        maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    content: {
        type: String,
        maxlength: [10000, 'Content cannot exceed 10000 characters']
    },
    url: {
        type: String,
        required: [true, 'News URL is required'],
        validate: {
            validator: function(v) {
                return /^https?:\/\/.+/.test(v);
            },
            message: 'URL must be a valid HTTP/HTTPS link'
        }
    },
    urlToImage: {
        type: String,
        validate: {
            validator: function(v) {
                return !v || /^https?:\/\/.+/.test(v);
            },
            message: 'Image URL must be a valid HTTP/HTTPS link'
        }
    },
    source: {
        id: String,
        name: {
            type: String,
            required: [true, 'Source name is required']
        }
    },
    author: {
        type: String,
        default: ''
    },
    publishedAt: {
        type: Date,
        required: [true, 'Published date is required'],
        index: true
    },
    category: {
        type: String,
        enum: [
            'General', 'Business', 'Entertainment', 'Health', 'Science', 
            'Sports', 'Technology', 'World', 'Politics', 'Environment',
            'Disaster', 'Emergency', 'Weather', 'Crime', 'Education'
        ],
        default: 'General',
        index: true
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Medium',
        index: true
    },
    language: {
        type: String,
        default: 'en',
        index: true
    },
    country: {
        type: String,
        default: 'us',
        index: true
    },
    tags: [{
        type: String,
        trim: true
    }],
    isBreaking: {
        type: Boolean,
        default: false,
        index: true
    },
    isDisasterRelated: {
        type: Boolean,
        default: false,
        index: true
    },
    sentiment: {
        type: String,
        enum: ['Positive', 'Neutral', 'Negative'],
        default: 'Neutral'
    },
    viewCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true,
        index: true
    },
    fetchedAt: {
        type: Date,
        default: Date.now,
        index: true
    }
}, {
    timestamps: true
});

// Indexes for efficient querying
newsSchema.index({ 'publishedAt': -1, 'priority': -1 });
newsSchema.index({ 'category': 1, 'publishedAt': -1 });
newsSchema.index({ 'isBreaking': 1, 'publishedAt': -1 });
newsSchema.index({ 'isDisasterRelated': 1, 'publishedAt': -1 });
newsSchema.index({ 'isActive': 1, 'publishedAt': -1 });
newsSchema.index({ 'tags': 1 });

// Text search index
newsSchema.index({ 
    'title': 'text', 
    'description': 'text', 
    'content': 'text',
    'tags': 'text'
});

// Virtual for time ago
newsSchema.virtual('timeAgo').get(function() {
    const now = new Date();
    const published = new Date(this.publishedAt);
    const diffInSeconds = Math.floor((now - published) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return published.toLocaleDateString();
});

// Method to increment view count
newsSchema.methods.incrementView = function() {
    this.viewCount += 1;
    return this.save();
};

// Method to check if news is recent (within last 24 hours)
newsSchema.methods.isRecent = function() {
    const now = new Date();
    const published = new Date(this.publishedAt);
    const diffInHours = (now - published) / (1000 * 60 * 60);
    return diffInHours < 24;
};

// Pre-save middleware to extract tags from title and description
newsSchema.pre('save', function(next) {
    if (this.isModified('title') || this.isModified('description')) {
        const text = `${this.title} ${this.description}`.toLowerCase();
        
        // Check for disaster-related keywords
        const disasterKeywords = [
            'disaster', 'emergency', 'crisis', 'flood', 'earthquake', 'fire', 
            'hurricane', 'tornado', 'tsunami', 'wildfire', 'storm', 'drought',
            'pandemic', 'evacuation', 'rescue', 'relief', 'shelter', 'aid'
        ];
        
        // Check for environment-related keywords
        const environmentKeywords = [
            'climate', 'environment', 'global warming', 'carbon', 'emissions',
            'pollution', 'renewable', 'solar', 'wind', 'green energy',
            'sustainability', 'conservation', 'biodiversity', 'ecosystem',
            'deforestation', 'ocean', 'marine', 'wildlife', 'nature',
            'environmental', 'greenhouse', 'fossil fuel', 'clean energy'
        ];
        
        this.isDisasterRelated = disasterKeywords.some(keyword => 
            text.includes(keyword)
        );
        
        // Auto-categorize environment-related news
        if (environmentKeywords.some(keyword => text.includes(keyword))) {
            this.category = 'Environment';
        }
        
        // Extract potential tags
        const commonTags = [
            'breaking', 'urgent', 'alert', 'warning', 'update', 'latest',
            'live', 'developing', 'exclusive', 'report', 'analysis'
        ];
        
        const extractedTags = commonTags.filter(tag => 
            text.includes(tag)
        );
        
        if (extractedTags.length > 0) {
            this.tags = [...new Set([...this.tags, ...extractedTags])];
        }
    }
    
    next();
});

module.exports = mongoose.model('News', newsSchema);
