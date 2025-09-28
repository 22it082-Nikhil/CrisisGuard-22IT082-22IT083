import React, { useState, useEffect } from 'react';
import { 
    Container, Row, Col, Card, Badge, 
    Button, Form, Spinner, Alert, Modal,
    ButtonGroup, ToggleButton
} from 'react-bootstrap';
import { 
    ExclamationTriangle, Clock, Search, Newspaper,
    GeoAlt, Star, ArrowClockwise, 
    BoxArrowUpRight, Wifi, WifiOff, 
    ClockHistory, Filter, X
} from 'react-bootstrap-icons';
import './PublicNews.css'; // Reusing the same CSS for consistent styling

const DisasterAlerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedSeverity, setSelectedSeverity] = useState('');
    const [sortBy, setSortBy] = useState('publishedAt');
    const [sortOrder, setSortOrder] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [categories, setCategories] = useState([]);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState({
        nasa: { connected: true, name: 'NASA EONET' },
        gdacs: { connected: true, name: 'GDACS' },
        reliefweb: { connected: true, name: 'ReliefWeb' }
    });
    
    const allConnected = Object.values(connectionStatus).every(source => source.connected);
    const [lastUpdate, setLastUpdate] = useState(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [activeFilters, setActiveFilters] = useState({
        category: false,
        severity: false
    });

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';
    const ALERTS_PER_PAGE = 12;
    
    const SEVERITY_OPTIONS = [
        { value: 'High', label: 'High Severity' },
        { value: 'Medium', label: 'Medium Severity' },
        { value: 'Low', label: 'Low Severity' }
    ];
    const SEVERITY_COLORS = {
        'Red': 'danger',
        'Orange': 'warning',
        'Green': 'success'
    };

    // Fetch categories from the server
    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/disaster-alerts/categories/`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data && data.success) {
                setCategories(data.data || []);
            } else {
                console.error('Failed to fetch categories:', data?.message || 'Unknown error');
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
            setError(`Failed to load categories: ${err.message}`);
        }
    };

    // Fetch disaster alerts with filters
    const fetchAlerts = async (page = 1, reset = false) => {
        try {
            if (reset) {
                setLoading(true);
                setCurrentPage(1);
            } else if (page === 1) {
                setLoading(true);
            } else {
                setIsRefreshing(true);
            }

            setError('');
            
            // Build query parameters
            const params = new URLSearchParams();
            if (selectedCategory) params.append('category', selectedCategory);
            if (selectedSeverity) params.append('severity', selectedSeverity);
            if (page > 1) params.append('page', page);
            
            const apiUrl = `${API_BASE_URL}/disaster-alerts/?${params.toString()}`;
            console.log('Fetching from:', apiUrl);
            
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('API Response:', data);

            if (data && data.success) {
                const newAlerts = data.data || [];
                const newPagination = data.pagination || {};
                
                // Update connection status based on the sources from the backend
                if (data.sources && Array.isArray(data.sources)) {
                    const updatedStatus = {...connectionStatus};
                    
                    // Mark all sources as disconnected first
                    Object.keys(updatedStatus).forEach(key => {
                        updatedStatus[key].connected = false;
                    });
                    
                    // Update status for sources that responded
                    data.sources.forEach(source => {
                        if (source && source.id && updatedStatus[source.id]) {
                            updatedStatus[source.id] = {
                                ...updatedStatus[source.id],
                                connected: source.connected !== false, // default to true if not specified
                                name: source.name || source.id,
                                lastUpdated: source.lastUpdated || new Date().toISOString()
                            };
                        }
                    });
                    
                    setConnectionStatus(updatedStatus);
                    console.log('Updated connection status:', updatedStatus);
                }

                if (reset || page === 1) {
                    setAlerts(newAlerts);
                } else {
                    setAlerts(prev => [...prev, ...newAlerts]);
                }
                // Update pagination info if available
                if (data.pagination) {
                    setHasMore(data.pagination.hasNext);
                    setCurrentPage(data.pagination.page);
                } else {
                    setHasMore((data.data || []).length >= ALERTS_PER_PAGE);
                }
                setLastUpdate(new Date());
                // Reset all connections to true when we have a successful response
                setConnectionStatus({
                    nasa: { ...connectionStatus.nasa, connected: true },
                    gdacs: { ...connectionStatus.gdacs, connected: true },
                    reliefweb: { ...connectionStatus.reliefweb, connected: true }
                });
            } else {
                const errorMsg = data?.message || 'Failed to fetch disaster alerts';
                console.error('API Error:', errorMsg);
                setError(errorMsg);
                // Update all sources as disconnected on error
                setConnectionStatus({
                    nasa: { ...connectionStatus.nasa, connected: false },
                    gdacs: { ...connectionStatus.gdacs, connected: false },
                    reliefweb: { ...connectionStatus.reliefweb, connected: false }
                });
            }
        } catch (err) {
            console.error('Error fetching disaster alerts:', err);
            const errorMsg = `Failed to connect to the server: ${err.message}`;
            setError(errorMsg);
            
            // Update connection status based on error
            const source = err.config?.url || '';
            const updatedStatus = { ...connectionStatus };
            
            if (source.includes('nasa')) updatedStatus.nasa.connected = false;
            if (source.includes('gdacs')) updatedStatus.gdacs.connected = false;
            if (source.includes('reliefweb')) updatedStatus.reliefweb.connected = false;
            
            setConnectionStatus(updatedStatus);
            
            // Try to use cached data if available
            if (alerts.length > 0) {
                console.log('Using cached data');
                setError(prev => prev + ' Using cached data.');
            }
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    // Set up initial data fetching
    useEffect(() => {
        // Fetch categories
        fetchCategories();
        
        // Initial fetch
        fetchAlerts(1, true);

        // Set up SSE connection for real-time updates
        const eventSource = new EventSource(`${API_BASE_URL}/disaster-alerts/stream`);
        
        eventSource.onmessage = (event) => {
            try {
                const eventData = JSON.parse(event.data);
                if (eventData.type === 'UPDATE') {
                    setAlerts(eventData.data || []);
                    setLastUpdate(new Date());
                }
            } catch (err) {
                console.error('Error parsing SSE data:', err);
            }
        };

        eventSource.onerror = (error) => {
            console.error('SSE Error:', error);
            eventSource.close();
            // Update all sources as disconnected on SSE error
            setConnectionStatus(prevStatus => ({
                nasa: { ...prevStatus.nasa, connected: false },
                gdacs: { ...prevStatus.gdacs, connected: false },
                reliefweb: { ...prevStatus.reliefweb, connected: false }
            }));
        };

        return () => {
            eventSource.close();
        };
    }, []);
    
    // Refetch when filters change
    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchAlerts(1, true);
        }, 300);
        
        return () => clearTimeout(debounceTimer);
    }, [selectedCategory, selectedSeverity]);

    // Filter and sort alerts
    const getFilteredAlerts = () => {
        return alerts
            .filter(alert => {
                // Search filter
                const matchesSearch = !searchQuery || 
                    (alert.title && alert.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
                    (alert.description && alert.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                    (alert.location?.name && alert.location.name.toLowerCase().includes(searchQuery.toLowerCase()));
                
                // Category filter
                const matchesCategory = !selectedCategory || 
                    (alert.category && alert.category.toLowerCase() === selectedCategory.toLowerCase());
                
                // Severity filter
                const matchesSeverity = !selectedSeverity || 
                    (alert.severity && alert.severity.toLowerCase() === selectedSeverity.toLowerCase());
                
                return matchesSearch && matchesCategory && matchesSeverity;
            })
            .sort((a, b) => {
                // Sort by date by default
                if (sortBy === 'publishedAt') {
                    const dateA = new Date(a.publishedAt);
                    const dateB = new Date(b.publishedAt);
                    return sortOrder === 'asc' 
                        ? dateA - dateB
                        : dateB - dateA;
                }
                
                // Sort by severity
                if (sortBy === 'severity') {
                    const severityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
                    const aSeverity = severityOrder[a.severity] || 0;
                    const bSeverity = severityOrder[b.severity] || 0;
                    return sortOrder === 'asc' 
                        ? aSeverity - bSeverity
                        : bSeverity - aSeverity;
                }
                
                return 0;
            });
    };

    // Toggle filter panel
    const toggleFilters = () => {
        setShowFilters(!showFilters);
    };

    // Clear all filters
    const clearFilters = () => {
        setSelectedCategory('');
        setSelectedSeverity('');
        setSearchQuery('');
        setShowFilters(false);
    };

    // Check if any filters are active
    const hasActiveFilters = selectedCategory || selectedSeverity || searchQuery;

    const handleSearch = (e) => {
        e.preventDefault();
        fetchAlerts(1, true);
    };

    const handleRefresh = () => {
        fetchAlerts(1, true);
    };

    const handleLoadMore = () => {
        fetchAlerts(currentPage + 1, false);
        setCurrentPage(prev => prev + 1);
    };

    const handleAlertClick = (alert) => {
        setSelectedAlert(alert);
        setShowModal(true);
    };

    const getTimeAgo = (dateString) => {
        if (!dateString) return 'Unknown time';
        
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid date';
        
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return `${Math.floor(diffInSeconds / 86400)}d ago`;
    };
    
    // Get severity badge color
    const getSeverityBadgeVariant = (severity) => {
        const severityMap = {
            'High': 'danger',
            'Medium': 'warning',
            'Low': 'success',
            'Red': 'danger',
            'Orange': 'warning',
            'Green': 'success'
        };
        return severityMap[severity] || 'secondary';
    };

    const filteredAlerts = getFilteredAlerts();

    return (
        <Container fluid className="p-4">
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1><Newspaper className="me-2" /> Live News</h1>
                        <p>Latest updates on disasters, emergencies, and important events worldwide</p>
                    </div>
                </Col>
            </Row>

            {/* Connection Status */}
            {!allConnected && (
                <Alert variant="warning" className="mb-4">
                    <WifiOff className="me-2" />
                    Some data sources are not available. You may be seeing outdated information from the following sources: {' '}
                    {Object.values(connectionStatus)
                        .filter(source => !source.connected)
                        .map((source, index, array) => (
                            <span key={source.name}>
                                {source.name}
                                {index < array.length - 1 ? ', ' : ''}
                            </span>
                        ))}
                </Alert>
            )}

            {/* Search and Filter Bar */}
            <Card className="mb-4">
                <Card.Body>
                    <Form onSubmit={handleSearch}>
                        <Row className="g-3">
                            <Col xs={12} md={6} lg={4}>
                                <Form.Group controlId="searchQuery">
                                    <Form.Label className="d-flex align-items-center">
                                        <Search className="me-2" /> Search Alerts
                                    </Form.Label>
                                    <div className="input-group">
                                        <Form.Control
                                            type="search"
                                            placeholder="Search by location, event, or description..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            aria-label="Search alerts"
                                        />
                                        <Button 
                                            variant="primary" 
                                            type="submit" 
                                            disabled={loading}
                                        >
                                            Search
                                        </Button>
                                    </div>
                                </Form.Group>
                            </Col>
                            
                            <Col xs={12} md={6} lg={8} className="d-flex align-items-end justify-content-end">
                                <div className="d-flex gap-2">
                                    <Button 
                                        variant={showFilters ? 'primary' : 'outline-primary'} 
                                        onClick={toggleFilters}
                                        className="d-flex align-items-center"
                                    >
                                        <Filter className="me-1" />
                                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                                        {hasActiveFilters && (
                                            <Badge bg="danger" className="ms-2">
                                                {[selectedCategory, selectedSeverity, searchQuery].filter(Boolean).length}
                                            </Badge>
                                        )}
                                    </Button>
                                    
                                    <Button 
                                        variant="outline-secondary" 
                                        onClick={handleRefresh}
                                        disabled={loading || isRefreshing}
                                        className="d-flex align-items-center"
                                    >
                                        {isRefreshing ? (
                                            <Spinner animation="border" size="sm" className="me-2" />
                                        ) : (
                                            <ArrowClockwise className="me-1" />
                                        )}
                                        Refresh
                                    </Button>
                                    
                                    {hasActiveFilters && (
                                        <Button 
                                            variant="outline-danger" 
                                            onClick={clearFilters}
                                            className="d-flex align-items-center"
                                        >
                                            <X className="me-1" />
                                            Clear Filters
                                        </Button>
                                    )}
                                </div>
                            </Col>
                            
                            {/* Filter Panel */}
                            {showFilters && (
                                <Col xs={12}>
                                    <Card className="mt-3">
                                        <Card.Body>
                                            <Row>
                                                <Col md={6} lg={4}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Category</Form.Label>
                                                        <Form.Select 
                                                            value={selectedCategory}
                                                            onChange={(e) => setSelectedCategory(e.target.value || '')}
                                                        >
                                                            <option value="">All Categories</option>
                                                            {categories.map(category => (
                                                                <option key={category} value={category}>
                                                                    {category}
                                                                </option>
                                                            ))}
                                                        </Form.Select>
                                                    </Form.Group>
                                                </Col>
                                                
                                                <Col md={6} lg={4}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Severity</Form.Label>
                                                        <Form.Select 
                                                            value={selectedSeverity}
                                                            onChange={(e) => setSelectedSeverity(e.target.value || '')}
                                                        >
                                                            <option value="">All Severities</option>
                                                            <option value="High">High Severity</option>
                                                            <option value="Medium">Medium Severity</option>
                                                            <option value="Low">Low Severity</option>
                                                        </Form.Select>
                                                    </Form.Group>
                                                </Col>
                                                
                                                <Col md={6} lg={4}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Sort By</Form.Label>
                                                        <Form.Select 
                                                            value={sortBy}
                                                            onChange={(e) => setSortBy(e.target.value)}
                                                        >
                                                            <option value="publishedAt">Most Recent</option>
                                                            <option value="severity">Severity</option>
                                                        </Form.Select>
                                                    </Form.Group>
                                                </Col>
                                                
                                                <Col xs={12} className="d-flex justify-content-end">
                                                    <ButtonGroup className="mb-2">
                                                        <Button 
                                                            variant={sortOrder === 'desc' ? 'primary' : 'outline-primary'}
                                                            onClick={() => setSortOrder('desc')}
                                                        >
                                                            Descending
                                                        </Button>
                                                        <Button 
                                                            variant={sortOrder === 'asc' ? 'primary' : 'outline-primary'}
                                                            onClick={() => setSortOrder('asc')}
                                                        >
                                                            Ascending
                                                        </Button>
                                                    </ButtonGroup>
                                                </Col>
                                            </Row>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            )}
                        </Row>
                    </Form>
                </Card.Body>
                
                {/* Last Update */}
                <Card.Footer className="text-muted d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                        <Wifi className={allConnected ? 'text-success' : 'text-warning'} />
                        <span className="ms-2">
                            <span>
                                {Object.values(connectionStatus).map((source, index) => (
                                    <span key={source.name} className="me-2">
                                        {index > 0 && '• '}
                                        <span className={source.connected ? 'text-success' : 'text-danger'}>
                                            {source.name} {source.connected ? '✓' : '✗'}
                                        </span>
                                    </span>
                                ))}
                                {!allConnected && (
                                    <span className="text-warning ms-2">Some sources may be using cached data</span>
                                )}
                            </span>
                        </span>
                    </div>
                    
                    {lastUpdate && (
                        <div className="text-end">
                            <small>
                                <ClockHistory size={12} className="me-1" />
                                Last updated: {new Date(lastUpdate).toLocaleString()}
                            </small>
                        </div>
                    )}
                </Card.Footer>
            </Card>

            {/* Loading State */}
            {loading && !isRefreshing && (
                <div className="text-center py-5">
                    <Spinner 
                        animation="border" 
                        role="status" 
                        variant="primary"
                        className="me-2"
                        style={{ width: '3rem', height: '3rem' }}
                    >
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                    <div className="mt-3">
                        <h5>Loading Disaster Alerts</h5>
                        <p className="text-muted">Fetching the latest disaster information from NASA EONET...</p>
                    </div>
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div className="text-center py-5">
                    <div className="bg-soft-danger d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{ width: '80px', height: '80px' }}>
                        <ExclamationTriangle size={40} className="text-danger" />
                    </div>
                    <h4>Error Loading Alerts</h4>
                    <p className="text-muted mb-4">
                        {error}
                        {!allConnected && ' You are currently viewing cached data.'}
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                        <Button 
                            variant="outline-danger" 
                            onClick={() => fetchAlerts(1, true)}
                            className="d-flex align-items-center"
                        >
                            <ArrowClockwise className="me-1" /> Try Again
                        </Button>
                        {!allConnected && (
                            <Button 
                                variant="outline-primary" 
                                href="https://eonet.gsfc.nasa.gov/" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="d-flex align-items-center"
                            >
                                Visit NASA EONET <BoxArrowUpRight size={14} className="ms-1" />
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {/* No Results */}
            {!loading && !error && filteredAlerts.length === 0 && (
                <div className="text-center py-5">
                    <div className="bg-soft-primary d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{ width: '100px', height: '100px' }}>
                        <ExclamationTriangle size={48} className="text-primary" />
                    </div>
                    <h4>No Disaster Alerts Found</h4>
                    <p className="text-muted mb-4">
                        {searchQuery || selectedCategory || selectedSeverity 
                            ? 'No alerts match your current search and filter criteria.'
                            : 'There are currently no active disaster alerts in our database.'}
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                        <Button 
                            variant="outline-primary" 
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('');
                                setSelectedSeverity('');
                                fetchAlerts(1, true);
                            }}
                            className="d-flex align-items-center"
                        >
                            <ArrowClockwise className="me-1" /> Reset Filters
                        </Button>
                        <Button 
                            variant="primary" 
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="d-flex align-items-center"
                        >
                            {isRefreshing ? (
                                <Spinner animation="border" size="sm" className="me-2" />
                            ) : (
                                <ArrowClockwise className="me-1" />
                            )}
                            Refresh Data
                        </Button>
                    </div>
                    {!allConnected && (
                        <div className="alert alert-warning mt-4 mb-0" role="alert">
                            <div className="d-flex align-items-center">
                                <WifiOff size={16} className="me-2" />
                                <span>You are currently offline. Some alerts may not be up to date.</span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Alerts Grid */}
            {!loading && !error && filteredAlerts.length > 0 && (
                <>
                    <Row xs={1} md={2} lg={3} className="g-4">
                        {filteredAlerts.map((alert) => (
                            <Col key={alert.id}>
                                <Card 
                                    className="h-100 alert-card shadow-sm"
                                    onClick={() => handleAlertClick(alert)}
                                    style={{ 
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                        borderLeft: `4px solid var(--bs-${getSeverityBadgeVariant(alert.severity)}`
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                    onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
                                >
                                    <Card.Header className="d-flex justify-content-between align-items-center bg-white">
                                        <Badge 
                                            bg={getSeverityBadgeVariant(alert.severity)}
                                            className="d-flex align-items-center"
                                        >
                                            <ExclamationTriangle size={12} className="me-1" />
                                            {alert.severity || 'Alert'}
                                        </Badge>
                                        <small className="text-muted d-flex align-items-center">
                                            <Clock size={12} className="me-1" />
                                            {getTimeAgo(alert.publishedAt)}
                                        </small>
                                    </Card.Header>
                                    <Card.Body className="d-flex flex-column">
                                        <div className="mb-2">
                                            <Badge 
                                                bg="light" 
                                                text="dark" 
                                                className="text-uppercase fw-normal"
                                                style={{ fontSize: '0.7rem' }}
                                            >
                                                {alert.category || 'Disaster'}
                                            </Badge>
                                        </div>
                                        <Card.Title className="h6 mb-2 text-truncate" title={alert.title}>
                                            {alert.title}
                                        </Card.Title>
                                        <Card.Text className="small text-muted flex-grow-1" style={{ minHeight: '40px' }}>
                                            {alert.description 
                                                ? (alert.description.length > 120 
                                                    ? `${alert.description.substring(0, 120)}...`
                                                    : alert.description)
                                                : 'No description available.'}
                                        </Card.Text>
                                        <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                                            <div className="d-flex align-items-center" style={{ maxWidth: '70%' }}>
                                                <GeoAlt size={14} className="me-1 text-muted flex-shrink-0" />
                                                <small 
                                                    className="text-muted text-truncate" 
                                                    title={alert.location?.name || 'Location not specified'}
                                                >
                                                    {alert.location?.name || 'Location not specified'}
                                                </small>
                                            </div>
                                            <Button 
                                                variant="outline-primary" 
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    window.open(alert.url, '_blank', 'noopener,noreferrer');
                                                }}
                                                className="d-flex align-items-center"
                                            >
                                                <span className="d-none d-sm-inline">Details</span>
                                                <BoxArrowUpRight size={14} className="ms-1" />
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>

                    {/* Load More Button */}
                    {hasMore && (
                        <div className="text-center mt-4">
                            <Button 
                                variant="outline-primary" 
                                onClick={handleLoadMore}
                                disabled={loading}
                                className="px-4"
                            >
                                {loading ? (
                                    <Spinner animation="border" size="sm" className="me-2" />
                                ) : null}
                                Load More Alerts
                            </Button>
                        </div>
                    )}
                </>
            )}

            {/* Alert Detail Modal */}
            <Modal 
                show={showModal} 
                onHide={() => setShowModal(false)} 
                size="lg"
                centered
            >
                {selectedAlert && (
                    <>
                        <Modal.Header closeButton className="border-0 pb-0">
                            <div className="w-100">
                                <div className="d-flex justify-content-between align-items-start">
                                    <Modal.Title className="h5 mb-0">
                                        {selectedAlert.title}
                                    </Modal.Title>
                                    <Badge 
                                        bg={getSeverityBadgeVariant(selectedAlert.severity)}
                                        className="d-flex align-items-center ms-2"
                                    >
                                        <ExclamationTriangle size={12} className="me-1" />
                                        {selectedAlert.severity}
                                    </Badge>
                                </div>
                                <div className="d-flex flex-wrap gap-2 mt-2">
                                    <Badge bg="light" text="dark" className="text-uppercase">
                                        {selectedAlert.category || 'Disaster'}
                                    </Badge>
                                    <Badge bg="light" text="dark">
                                        <Clock size={12} className="me-1" />
                                        {new Date(selectedAlert.publishedAt).toLocaleString()}
                                    </Badge>
                                    <Badge bg="light" text="dark">
                                        <GeoAlt size={12} className="me-1" />
                                        {selectedAlert.location?.name || 'Location not specified'}
                                    </Badge>
                                </div>
                            </div>
                        </Modal.Header>
                        
                        <Modal.Body className="pt-3">
                            <div className="mb-4">
                                <div 
                                    className="rounded mb-3" 
                                    style={{
                                        height: '250px',
                                        backgroundImage: `url(${selectedAlert.imageUrl})`,
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center',
                                        position: 'relative'
                                    }}
                                >
                                    <div 
                                        className="position-absolute top-0 start-0 w-100 h-100"
                                        style={{
                                            background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.6) 100%)',
                                            borderRadius: '0.25rem'
                                        }}
                                    ></div>
                                    <div className="position-absolute bottom-0 start-0 p-3 text-white">
                                        <h5 className="mb-1">{selectedAlert.title}</h5>
                                        <small>
                                            Last updated: {getTimeAgo(selectedAlert.publishedAt)}
                                        </small>
                                    </div>
                                </div>
                                
                                <div className="mb-4">
                                    <h6 className="mb-2 text-uppercase text-muted small fw-bold">Description</h6>
                                    <div className="p-3 bg-light rounded">
                                        {selectedAlert.description || 'No description available for this alert.'}
                                    </div>
                                </div>
                                
                                <Row className="g-3">
                                    <Col md={6}>
                                        <div className="p-3 bg-light rounded h-100">
                                            <h6 className="mb-3 text-uppercase text-muted small fw-bold">Event Details</h6>
                                            <dl className="mb-0">
                                                <dt className="small text-muted mb-1">Type</dt>
                                                <dd className="mb-2">{selectedAlert.category || 'Not specified'}</dd>
                                                
                                                <dt className="small text-muted mb-1">Severity</dt>
                                                <dd className="mb-2">
                                                    <Badge bg={getSeverityBadgeVariant(selectedAlert.severity)}>
                                                        {selectedAlert.severity || 'Unknown'}
                                                    </Badge>
                                                </dd>
                                                
                                                <dt className="small text-muted mb-1">Status</dt>
                                                <dd className="mb-0">
                                                    <Badge bg={selectedAlert.status === 'Closed' ? 'secondary' : 'success'}>
                                                        {selectedAlert.status || 'Active'}
                                                    </Badge>
                                                </dd>
                                            </dl>
                                        </div>
                                    </Col>
                                    
                                    <Col md={6}>
                                        <div className="p-3 bg-light rounded h-100">
                                            <h6 className="mb-3 text-uppercase text-muted small fw-bold">Location</h6>
                                            <div className="d-flex align-items-center mb-3">
                                                <div className="bg-white p-2 rounded me-2">
                                                    <GeoAlt size={20} className="text-primary" />
                                                </div>
                                                <div>
                                                    <div className="fw-medium">{selectedAlert.location?.name || 'Not specified'}</div>
                                                    {selectedAlert.location?.coordinates && (
                                                        <small className="text-muted">
                                                            {selectedAlert.location.coordinates.join(', ')}
                                                        </small>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            <div className="bg-white p-3 rounded text-center" style={{ height: '120px' }}>
                                                <div className="h-100 d-flex flex-column justify-content-center">
                                                    <small className="text-muted d-block mb-2">Map View</small>
                                                    <div className="text-muted">
                                                        <small>Map integration can be added here</small>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        </Modal.Body>
                        
                        <Modal.Footer className="border-0 pt-0">
                            <Button 
                                variant="outline-secondary" 
                                onClick={() => setShowModal(false)}
                                className="d-flex align-items-center"
                            >
                                Close
                            </Button>
                            <Button 
                                variant="primary" 
                                onClick={() => window.open(selectedAlert.url, '_blank', 'noopener,noreferrer')}
                                className="d-flex align-items-center"
                            >
                                View Full Report <BoxArrowUpRight size={14} className="ms-1" />
                            </Button>
                        </Modal.Footer>
                    </>
                )}
            </Modal>
        </Container>
    );
};

export default DisasterAlerts;
