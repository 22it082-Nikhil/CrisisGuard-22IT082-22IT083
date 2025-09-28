import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Form, Spinner, Alert, Modal } from 'react-bootstrap';
import { 
    Newspaper, Clock, Search, 
    Globe, Star, ArrowClockwise, 
    BoxArrowUpRight, Wifi, WifiOff
} from 'react-bootstrap-icons';
import './PublicNews.css';

const PublicNews = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedPriority, setSelectedPriority] = useState('');
    const [showEnvironmentOnly, setShowEnvironmentOnly] = useState(false);
    const [sortBy, setSortBy] = useState('publishedAt');
    const [sortOrder, setSortOrder] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [categories, setCategories] = useState([]);
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [isConnected, setIsConnected] = useState(true);
    const [lastUpdate, setLastUpdate] = useState(null);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';
    const NEWS_PER_PAGE = 12;

    // Fetch news data
    const fetchNews = async (page = 1, reset = false) => {
        try {
            setLoading(true);
            setError('');

            const params = new URLSearchParams({
                page: page.toString(),
                limit: NEWS_PER_PAGE.toString(),
                sortBy,
                sortOrder
            });

            if (searchQuery) params.append('search', searchQuery);
            if (selectedCategory) params.append('category', selectedCategory);
            if (selectedPriority) params.append('priority', selectedPriority);
            if (showEnvironmentOnly) params.append('category', 'Environment');

            const response = await fetch(`${API_BASE_URL}/news?${params}`);
            const data = await response.json();

            if (data.success) {
                if (reset) {
                    setNews(data.data);
                } else {
                    setNews(prev => [...prev, ...data.data]);
                }
                setTotalPages(data.totalPages);
                setHasMore(data.hasMore);
                setCurrentPage(page);
                setLastUpdate(new Date());
            } else {
                setError(data.message || 'Failed to fetch news');
            }
        } catch (err) {
            setError('Network error. Please check your connection.');
            setIsConnected(false);
        } finally {
            setLoading(false);
        }
    };


    // Fetch categories
    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/news/categories`);
            const data = await response.json();
            if (data.success) {
                setCategories(data.data);
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
        }
    };

    // Setup SSE connection for real-time updates
    useEffect(() => {
        const eventSource = new EventSource(`${API_BASE_URL}/news/stream`);
        
        eventSource.onopen = () => {
            setIsConnected(true);
        };

        eventSource.onerror = () => {
            setIsConnected(false);
        };

        eventSource.addEventListener('news_updated', (event) => {
            try {
                const newArticle = JSON.parse(event.data);
                setNews(prev => [newArticle, ...prev.slice(0, NEWS_PER_PAGE - 1)]);
                setLastUpdate(new Date());
            } catch (err) {
                console.error('Error parsing news update:', err);
            }
        });


        return () => {
            eventSource.close();
        };
    }, []);

    // Initial data fetch
    useEffect(() => {
        fetchNews(1, true);
        fetchCategories();
    }, []);

    // Refetch when filters change
    useEffect(() => {
        if (!loading) {
            fetchNews(1, true);
        }
    }, [searchQuery, selectedCategory, selectedPriority, showEnvironmentOnly, sortBy, sortOrder]);

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        fetchNews(1, true);
    };

    // Handle load more
    const handleLoadMore = () => {
        if (hasMore && !loading) {
            fetchNews(currentPage + 1, false);
        }
    };

    // Handle article click
    const handleArticleClick = (article) => {
        setSelectedArticle(article);
        setShowModal(true);
    };

    // Handle external link
    const handleExternalLink = (url) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    // Get priority color
    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Critical': return 'danger';
            case 'High': return 'warning';
            case 'Medium': return 'info';
            case 'Low': return 'success';
            default: return 'secondary';
        }
    };

    // Format time ago
    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        return date.toLocaleDateString();
    };

    // Clear filters
    const clearFilters = () => {
        setSearchQuery('');
        setSelectedCategory('');
        setSelectedPriority('');
        setShowEnvironmentOnly(false);
        setSortBy('publishedAt');
        setSortOrder('desc');
    };

    return (
        <div className="public-news-container">
            <Container fluid>
                {/* Header */}
                <div className="news-header">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h1 className="news-title">
                                <Newspaper className="me-2" />
                                Live News Updates
                            </h1>
                            <p className="news-subtitle">Stay informed with the latest news from around the world</p>
                        </div>
                        <div className="d-flex align-items-center gap-3">
                            <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
                                {isConnected ? <Wifi className="me-1" /> : <WifiOff className="me-1" />}
                                {isConnected ? 'Live' : 'Offline'}
                            </div>
                            <Button 
                                variant="outline-primary" 
                                onClick={() => fetchNews(1, true)}
                                disabled={loading}
                            >
                                <ArrowClockwise className="me-1" />
                                Refresh
                            </Button>
                        </div>
                    </div>


                    {/* Filters */}
                    <Card className="news-filters-card">
                        <Card.Body>
                            <Row className="g-3">
                                <Col md={4}>
                                    <Form onSubmit={handleSearch}>
                                        <div className="search-input-group">
                                            <Search className="search-icon" />
                                            <Form.Control
                                                type="text"
                                                placeholder="Search news..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </Form>
                                </Col>
                                <Col md={2}>
                                    <Form.Select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                    >
                                        <option value="">All Categories</option>
                                        {categories.map(category => (
                                            <option key={category} value={category}>{category}</option>
                                        ))}
                                    </Form.Select>
                                </Col>
                                <Col md={2}>
                                    <Form.Select
                                        value={selectedPriority}
                                        onChange={(e) => setSelectedPriority(e.target.value)}
                                    >
                                        <option value="">All Priorities</option>
                                        <option value="Critical">Critical</option>
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                    </Form.Select>
                                </Col>
                                <Col md={2}>
                                    <Form.Select
                                        value={`${sortBy}-${sortOrder}`}
                                        onChange={(e) => {
                                            const [field, order] = e.target.value.split('-');
                                            setSortBy(field);
                                            setSortOrder(order);
                                        }}
                                    >
                                        <option value="publishedAt-desc">Latest First</option>
                                        <option value="publishedAt-asc">Oldest First</option>
                                        <option value="viewCount-desc">Most Viewed</option>
                                        <option value="priority-desc">Priority</option>
                                    </Form.Select>
                                </Col>
                                <Col md={2}>
                                    <div className="d-flex gap-2">
                                        <Button
                                            variant={showEnvironmentOnly ? "success" : "outline-success"}
                                            size="sm"
                                            onClick={() => setShowEnvironmentOnly(!showEnvironmentOnly)}
                                        >
                                            Environment
                                        </Button>
                                        
                                    </div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </div>

                {/* Error Alert */}
                {error && (
                    <Alert variant="danger" className="mb-4">
                        {error}
                    </Alert>
                )}

                {/* News Grid */}
                <Row className="g-4">
                    {news.map((article, index) => (
                        <Col key={article._id || index} md={6} lg={4}>
                            <Card className="news-card h-100">
                                {article.urlToImage && (
                                    <div className="news-image-container">
                                        <Card.Img 
                                            variant="top" 
                                            src={article.urlToImage} 
                                            className="news-image"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                            }}
                                        />
                                        {article.isBreaking && (
                                            <Badge bg="danger" className="breaking-badge-overlay">
                                                BREAKING
                                            </Badge>
                                        )}
                                    </div>
                                )}
                                <Card.Body className="d-flex flex-column">
                                    <div className="news-meta mb-2">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <Badge bg={getPriorityColor(article.priority)} className="priority-badge">
                                                {article.priority}
                                            </Badge>
                                            <small className="text-muted">
                                                <Clock className="me-1" />
                                                {formatTimeAgo(article.publishedAt)}
                                            </small>
                                        </div>
                                        <div className="news-source">
                                            <Globe className="me-1" />
                                            {article.source.name}
                                        </div>
                                    </div>
                                    
                                    <Card.Title className="news-title-text">
                                        {article.title}
                                    </Card.Title>
                                    
                                    <Card.Text className="news-description">
                                        {article.description}
                                    </Card.Text>
                                    
                                    <div className="news-tags mt-auto">
                                        {article.tags && article.tags.slice(0, 3).map((tag, idx) => (
                                            <Badge key={idx} bg="light" text="dark" className="me-1">
                                                {tag}
                                            </Badge>
                                        ))}
                                        {article.isDisasterRelated && (
                                            <Badge bg="warning" text="dark">
                                                Disaster Related
                                            </Badge>
                                        )}
                                    </div>
                                    
                                    <div className="news-actions mt-3">
                                        <Button
                                            variant="outline-primary"
                                            size="sm"
                                            onClick={() => handleArticleClick(article)}
                                            className="me-2"
                                        >
                                            Read More
                                        </Button>
                                        <Button
                                            variant="outline-secondary"
                                            size="sm"
                                            onClick={() => handleExternalLink(article.url)}
                                        >
                                            <BoxArrowUpRight className="me-1" />
                                            Source
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>

                {/* Loading Spinner */}
                {loading && (
                    <div className="text-center my-4">
                        <Spinner animation="border" role="status">
                            <span className="visually-hidden">Loading news...</span>
                        </Spinner>
                    </div>
                )}

                {/* Load More Button */}
                {hasMore && !loading && (
                    <div className="text-center my-4">
                        <Button variant="primary" onClick={handleLoadMore}>
                            Load More News
                        </Button>
                    </div>
                )}

                {/* No News Message */}
                {!loading && news.length === 0 && (
                    <div className="text-center my-5">
                        <Newspaper size={64} className="text-muted mb-3" />
                        <h4 className="text-muted">No news articles found</h4>
                        <p className="text-muted">Try adjusting your filters or search terms</p>
                    </div>
                )}

                {/* Last Update Info */}
                {lastUpdate && (
                    <div className="text-center text-muted mt-4">
                        <small>Last updated: {lastUpdate.toLocaleTimeString()}</small>
                    </div>
                )}
            </Container>

            {/* Article Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>
                        {selectedArticle?.isBreaking && (
                            <Badge bg="danger" className="me-2">BREAKING</Badge>
                        )}
                        {selectedArticle?.title}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedArticle && (
                        <>
                            <div className="article-meta mb-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <strong>{selectedArticle.source.name}</strong>
                                        <span className="text-muted ms-2">
                                            <Clock className="me-1" />
                                            {formatTimeAgo(selectedArticle.publishedAt)}
                                        </span>
                                    </div>
                                    <Badge bg={getPriorityColor(selectedArticle.priority)}>
                                        {selectedArticle.priority}
                                    </Badge>
                                </div>
                            </div>
                            
                            {selectedArticle.urlToImage && (
                                <img 
                                    src={selectedArticle.urlToImage} 
                                    alt={selectedArticle.title}
                                    className="img-fluid mb-3 rounded"
                                />
                            )}
                            
                            <p className="article-description">{selectedArticle.description}</p>
                            
                            {selectedArticle.content && (
                                <div className="article-content">
                                    {selectedArticle.content}
                                </div>
                            )}
                            
                            <div className="article-tags mt-3">
                                {selectedArticle.tags && selectedArticle.tags.map((tag, idx) => (
                                    <Badge key={idx} bg="light" text="dark" className="me-1">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Close
                    </Button>
                    <Button 
                        variant="primary" 
                        onClick={() => handleExternalLink(selectedArticle?.url)}
                    >
                        <BoxArrowUpRight className="me-1" />
                        Read Full Article
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default PublicNews;
