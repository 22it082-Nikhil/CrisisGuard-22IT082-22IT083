import React, { useState, useEffect } from 'react';
import { 
    Container, Row, Col, Card, Button, Form, Modal, 
    Table, Badge, Alert, Spinner, Pagination, FormControl,
    InputGroup, Dropdown, DropdownButton
} from 'react-bootstrap';
import {
    PlusCircle, PencilSquare, Trash, Eye, Search,
    ExclamationTriangle, Fire, Droplet,
    Megaphone
} from 'react-bootstrap-icons';
import './DisasterManagement.css';

const DisasterManagement = () => {
    const [disasters, setDisasters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDisaster, setEditingDisaster] = useState(null);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterSeverity, setFilterSeverity] = useState('');

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        type: '',
        severity: 'Medium',
        status: 'Active',
        description: '',
        location: {
            address: '',
            city: '',
            state: '',
            zipCode: '',
            coordinates: {
                lat: '',
                lng: ''
            }
        },
        timeline: {
            startDate: '',
            endDate: ''
        },
        impact: {
            casualties: {
                injured: 0,
                fatalities: 0
            },
            propertyDamage: 'Minimal'
        },
        isPublic: true
    });

    const disasterTypes = [
        'Earthquake', 'Flood', 'Wildfire', 'Hurricane', 'Tornado',
        'Tsunami', 'Volcanic Eruption', 'Landslide', 'Drought',
        'Heatwave', 'Blizzard', 'Avalanche', 'Chemical Spill',
        'Nuclear Accident', 'Pandemic', 'Terrorist Attack', 'Other'
    ];

    const severityLevels = ['Low', 'Medium', 'High', 'Critical'];
    const statusOptions = ['Active', 'Under Control', 'Resolved', 'Monitoring'];
    const damageLevels = ['Minimal', 'Minor', 'Moderate', 'Severe', 'Catastrophic'];

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    useEffect(() => {
        fetchDisasters();
    }, [currentPage, searchTerm, filterType, filterStatus, filterSeverity]);

    const fetchDisasters = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            let url = `${API_BASE_URL}/disasters?page=${currentPage}&limit=10`;
            if (searchTerm) url += `&search=${searchTerm}`;
            if (filterType) url += `&type=${filterType}`;
            if (filterStatus) url += `&status=${filterStatus}`;
            if (filterSeverity) url += `&severity=${filterSeverity}`;

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setDisasters(data.data);
                setTotalPages(data.totalPages);
            } else {
                console.error('Failed to fetch disasters');
            }
        } catch (error) {
            console.error('Error fetching disasters:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const url = modalMode === 'create' 
                ? `${API_BASE_URL}/disasters`
                : `${API_BASE_URL}/disasters/${editingDisaster._id}`;
            
            const method = modalMode === 'create' ? 'POST' : 'PUT';

            // Build payload with numeric coordinates
            const lat = parseFloat(formData.location.coordinates?.lat);
            const lng = parseFloat(formData.location.coordinates?.lng);
            if (Number.isNaN(lat) || Number.isNaN(lng)) {
                alert('Please provide valid Latitude and Longitude');
                return;
            }
            const payload = {
                ...formData,
                location: {
                    ...formData.location,
                    coordinates: { lat, lng }
                },
                timeline: {
                    ...formData.timeline,
                    // Ensure ISO strings if provided from datetime-local
                    startDate: formData.timeline.startDate ? new Date(formData.timeline.startDate).toISOString() : undefined,
                    endDate: formData.timeline.endDate ? new Date(formData.timeline.endDate).toISOString() : undefined,
                }
            };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                setShowModal(false);
                resetForm();
                fetchDisasters();
            } else {
                const errText = await response.text();
                alert(`Failed to save disaster: ${response.status} ${errText}`);
            }
        } catch (error) {
            console.error('Error saving disaster:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this disaster?')) {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/disasters/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    fetchDisasters();
                } else {
                    const errText = await response.text();
                    alert(`Failed to delete disaster: ${response.status} ${errText}`);
                }
            } catch (error) {
                alert(`Error deleting disaster: ${error?.message || error}`);
            }
        }
    };

    const openCreateModal = () => {
        setModalMode('create');
        setEditingDisaster(null);
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (disaster) => {
        setModalMode('edit');
        setEditingDisaster(disaster);
        setFormData({
            title: disaster.title,
            type: disaster.type,
            severity: disaster.severity,
            status: disaster.status,
            description: disaster.description,
            location: disaster.location,
            timeline: disaster.timeline,
            impact: disaster.impact,
            isPublic: disaster.isPublic
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({
            title: '',
            type: '',
            severity: 'Medium',
            status: 'Active',
            description: '',
            location: {
                address: '',
                city: '',
                state: '',
                zipCode: '',
                coordinates: {
                    lat: '',
                    lng: ''
                }
            },
            timeline: {
                startDate: '',
                endDate: ''
            },
            impact: {
                casualties: {
                    injured: 0,
                    fatalities: 0
                },
                propertyDamage: 'Minimal'
            },
            isPublic: true
        });
    };

    const getDisasterIcon = (type) => {
        const iconMap = {
            'Earthquake': <ExclamationTriangle className="text-warning" />,
            'Flood': <Droplet className="text-info" />,
            'Wildfire': <Fire className="text-danger" />,
            'Hurricane': <ExclamationTriangle className="text-primary" />,
            'Tornado': <ExclamationTriangle className="text-secondary" />,
            'Tsunami': <Droplet className="text-danger" />,
            'Volcanic Eruption': <ExclamationTriangle className="text-danger" />,
            'Landslide': <ExclamationTriangle className="text-warning" />,
            'Drought': <ExclamationTriangle className="text-warning" />,
            'Heatwave': <Fire className="text-danger" />,
            'Blizzard': <ExclamationTriangle className="text-info" />,
            'Avalanche': <ExclamationTriangle className="text-warning" />,
            'Chemical Spill': <ExclamationTriangle className="text-danger" />,
            'Nuclear Accident': <ExclamationTriangle className="text-danger" />,
            'Pandemic': <ExclamationTriangle className="text-warning" />,
            'Terrorist Attack': <ExclamationTriangle className="text-danger" />,
            'Other': <Megaphone className="text-secondary" />
        };
        return iconMap[type] || <Megaphone className="text-secondary" />;
    };

    const getSeverityColor = (severity) => {
        const colorMap = {
            'Low': 'success',
            'Medium': 'warning',
            'High': 'danger',
            'Critical': 'dark'
        };
        return colorMap[severity] || 'secondary';
    };

    const getStatusColor = (status) => {
        const colorMap = {
            'Active': 'danger',
            'Under Control': 'warning',
            'Resolved': 'success',
            'Monitoring': 'info'
        };
        return colorMap[status] || 'secondary';
    };

    if (loading) {
        return (
            <div className="loading-container">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
                <p className="mt-3">Loading disasters...</p>
            </div>
        );
    }

    return (
        <div className="disaster-management">
            <Container fluid>
                {/* Header */}
                <Row className="mb-4">
                    <Col>
                        <div className="page-header">
                            <h1><Megaphone className="me-3" />Disaster Management</h1>
                            <p>Monitor and manage all disaster alerts and information</p>
                        </div>
                    </Col>
                    <Col xs="auto">
                        <Button 
                            variant="primary" 
                            size="lg" 
                            onClick={openCreateModal}
                            className="create-button"
                        >
                            <PlusCircle className="me-2" />
                            Create Disaster Alert
                        </Button>
                    </Col>
                </Row>

                {/* Filters and Search */}
                <Row className="mb-4">
                    <Col md={4}>
                        <InputGroup>
                            <InputGroup.Text><Search /></InputGroup.Text>
                            <FormControl
                                placeholder="Search disasters..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </InputGroup>
                    </Col>
                    <Col md={2}>
                        <Form.Select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                        >
                            <option value="">All Types</option>
                            {disasterTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </Form.Select>
                    </Col>
                    <Col md={2}>
                        <Form.Select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="">All Status</option>
                            {statusOptions.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </Form.Select>
                    </Col>
                    <Col md={2}>
                        <Form.Select
                            value={filterSeverity}
                            onChange={(e) => setFilterSeverity(e.target.value)}
                        >
                            <option value="">All Severity</option>
                            {severityLevels.map(severity => (
                                <option key={severity} value={severity}>{severity}</option>
                            ))}
                        </Form.Select>
                    </Col>
                    <Col md={2}>
                        <Button 
                            variant="outline-secondary" 
                            onClick={() => {
                                setSearchTerm('');
                                setFilterType('');
                                setFilterStatus('');
                                setFilterSeverity('');
                            }}
                        >
                            Clear Filters
                        </Button>
                    </Col>
                </Row>

                {/* Disasters Table */}
                <Card className="disasters-table-card">
                    <Card.Body>
                        <Table responsive hover className="disasters-table">
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Title</th>
                                    <th>Location</th>
                                    <th>Severity</th>
                                    <th>Status</th>
                                    <th>Start Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {disasters.map((disaster) => (
                                    <tr key={disaster._id} className="disaster-row">
                                        <td>
                                            <div className="disaster-type">
                                                {getDisasterIcon(disaster.type)}
                                                <span className="ms-2">{disaster.type}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <strong>{disaster.title}</strong>
                                            <br />
                                            <small className="text-muted">
                                                {disaster.description.substring(0, 60)}...
                                            </small>
                                        </td>
                                        <td>
                                            <div className="location-info">
                                                <strong>{disaster.location.city}, {disaster.location.state}</strong>
                                                <br />
                                                <small className="text-muted">{disaster.location.address}</small>
                                            </div>
                                        </td>
                                        <td>
                                            <Badge bg={getSeverityColor(disaster.severity)}>
                                                {disaster.severity}
                                            </Badge>
                                        </td>
                                        <td>
                                            <Badge bg={getStatusColor(disaster.status)}>
                                                {disaster.status}
                                            </Badge>
                                        </td>
                                        <td>
                                            {new Date(disaster.timeline.startDate).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <Button
                                                    variant="outline-info"
                                                    size="sm"
                                                    className="me-1"
                                                    onClick={() => openEditModal(disaster)}
                                                >
                                                    <PencilSquare />
                                                </Button>
                                                <Button
                                                    variant="outline-danger"
                                                    size="sm"
                                                    onClick={() => handleDelete(disaster._id)}
                                                >
                                                    <Trash />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="pagination-container">
                                <Pagination>
                                    <Pagination.First 
                                        onClick={() => setCurrentPage(1)}
                                        disabled={currentPage === 1}
                                    />
                                    <Pagination.Prev 
                                        onClick={() => setCurrentPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    />
                                    
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                        <Pagination.Item
                                            key={page}
                                            active={page === currentPage}
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page}
                                        </Pagination.Item>
                                    ))}
                                    
                                    <Pagination.Next 
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    />
                                    <Pagination.Last 
                                        onClick={() => setCurrentPage(totalPages)}
                                        disabled={currentPage === totalPages}
                                    />
                                </Pagination>
                            </div>
                        )}
                    </Card.Body>
                </Card>

                {/* Create/Edit Modal */}
                <Modal 
                    show={showModal} 
                    onHide={() => setShowModal(false)}
                    size="lg"
                    className="disaster-modal"
                >
                    <Modal.Header closeButton>
                        <Modal.Title>
                            {modalMode === 'create' ? 'Create New Disaster Alert' : 'Edit Disaster Alert'}
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form onSubmit={handleSubmit}>
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Title *</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Type *</Form.Label>
                                        <Form.Select
                                            value={formData.type}
                                            onChange={(e) => setFormData({...formData, type: e.target.value})}
                                            required
                                        >
                                            <option value="">Select Type</option>
                                            {disasterTypes.map(type => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Severity *</Form.Label>
                                        <Form.Select
                                            value={formData.severity}
                                            onChange={(e) => setFormData({...formData, severity: e.target.value})}
                                            required
                                        >
                                            {severityLevels.map(severity => (
                                                <option key={severity} value={severity}>{severity}</option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Status *</Form.Label>
                                        <Form.Select
                                            value={formData.status}
                                            onChange={(e) => setFormData({...formData, status: e.target.value})}
                                            required
                                        >
                                            {statusOptions.map(status => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Form.Group className="mb-3">
                                <Form.Label>Description *</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    required
                                />
                            </Form.Group>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Address *</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={formData.location.address}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                location: {...formData.location, address: e.target.value}
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>City *</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={formData.location.city}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                location: {...formData.location, city: e.target.value}
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>State *</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={formData.location.state}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                location: {...formData.location, state: e.target.value}
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>ZIP Code</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={formData.location.zipCode}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                location: {...formData.location, zipCode: e.target.value}
                                            })}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Latitude *</Form.Label>
                                        <Form.Control
                                            type="number"
                                            step="any"
                                            value={formData.location.coordinates?.lat}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                location: {
                                                    ...formData.location,
                                                    coordinates: {
                                                        ...formData.location.coordinates,
                                                        lat: parseFloat(e.target.value) || ''
                                                    }
                                                }
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Longitude *</Form.Label>
                                        <Form.Control
                                            type="number"
                                            step="any"
                                            value={formData.location.coordinates?.lng}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                location: {
                                                    ...formData.location,
                                                    coordinates: {
                                                        ...formData.location.coordinates,
                                                        lng: parseFloat(e.target.value) || ''
                                                    }
                                                }
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Start Date *</Form.Label>
                                        <Form.Control
                                            type="datetime-local"
                                            value={formData.timeline.startDate}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                timeline: {...formData.timeline, startDate: e.target.value}
                                            })}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>End Date</Form.Label>
                                        <Form.Control
                                            type="datetime-local"
                                            value={formData.timeline.endDate}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                timeline: {...formData.timeline, endDate: e.target.value}
                                            })}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Injured Count</Form.Label>
                                        <Form.Control
                                            type="number"
                                            min="0"
                                            value={formData.impact.casualties.injured}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                impact: {
                                                    ...formData.impact,
                                                    casualties: {
                                                        ...formData.impact.casualties,
                                                        injured: parseInt(e.target.value) || 0
                                                    }
                                                }
                                            })}
                                        />
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Fatalities Count</Form.Label>
                                        <Form.Control
                                            type="number"
                                            min="0"
                                            value={formData.impact.casualties.fatalities}
                                            onChange={(e) => setFormData({
                                                ...formData, 
                                                impact: {
                                                    ...formData.impact,
                                                    casualties: {
                                                        ...formData.impact.casualties,
                                                        fatalities: parseInt(e.target.value) || 0
                                                    }
                                                }
                                            })}
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Form.Group className="mb-3">
                                <Form.Label>Property Damage</Form.Label>
                                <Form.Select
                                    value={formData.impact.propertyDamage}
                                    onChange={(e) => setFormData({
                                        ...formData, 
                                        impact: {...formData.impact, propertyDamage: e.target.value}
                                    })}
                                >
                                    {damageLevels.map(level => (
                                        <option key={level} value={level}>{level}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Check
                                    type="checkbox"
                                    label="Make this disaster alert public"
                                    checked={formData.isPublic}
                                    onChange={(e) => setFormData({...formData, isPublic: e.target.checked})}
                                />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setShowModal(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSubmit}>
                            {modalMode === 'create' ? 'Create Disaster' : 'Update Disaster'}
                        </Button>
                    </Modal.Footer>
                </Modal>
            </Container>
        </div>
    );
};

export default DisasterManagement; 