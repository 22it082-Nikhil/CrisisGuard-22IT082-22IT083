import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Badge, Table, Alert, Spinner } from 'react-bootstrap';
import { 
    PlusCircle, PersonPlus, Eye, Pencil, Trash, Calendar, GeoAltFill, 
    ExclamationTriangle, Clock, CheckCircle, XCircle, ArrowClockwise
} from 'react-bootstrap-icons';
import './DisasterManagement.css';

const AdminTasks = () => {
    console.log('AdminTasks component rendering...');
    
    const [tasks, setTasks] = useState([]);
    const [volunteers, setVolunteers] = useState([]);
    const [disasters, setDisasters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [message, setMessage] = useState('');
    const [stats, setStats] = useState({});

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    const [form, setForm] = useState({
        title: '',
        description: '',
        type: 'Emergency Response',
        priority: 'Medium',
        location: {
            address: '',
            city: '',
            state: '',
            zipCode: ''
        },
        requirements: {
            skills: [],
            minVolunteers: 1,
            maxVolunteers: 5
        },
        timeline: {
            estimatedStart: '',
            estimatedDuration: '',
            deadline: ''
        },
        disaster: '',
        resources: {
            provided: [],
            needed: []
        },
        safety: {
            riskLevel: 'Medium',
            safetyEquipment: [],
            safetyGuidelines: []
        },
        isUrgent: false,
        tags: []
    });

    useEffect(() => {
        console.log('AdminTasks component mounted');
        fetchTasks();
        fetchVolunteers();
        fetchDisasters();
        fetchStats();
    }, []);

    const fetchTasks = async () => {
        try {
            console.log('Fetching tasks...');
            const token = localStorage.getItem('token');
            console.log('Token:', token ? 'Present' : 'Missing');
            
            if (!token) {
                setMessage('No authentication token found. Please login again.');
                setLoading(false);
                return;
            }
            
            const res = await fetch(`${API_BASE_URL}/tasks`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            
            const data = await res.json();
            console.log('Tasks response:', data);
            
            if (data.success) {
                setTasks(data.data || []);
            } else {
                setMessage(data.message || 'Failed to fetch tasks');
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
            setMessage(`Network error fetching tasks: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const fetchVolunteers = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/tasks/volunteers/available`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            
            if (data.success) {
                setVolunteers(data.data);
            }
        } catch (error) {
            console.error('Error fetching volunteers:', error);
        }
    };

    const fetchDisasters = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/disasters`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            
            if (data.success) {
                setDisasters(data.data);
            }
        } catch (error) {
            console.error('Error fetching disasters:', error);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/tasks/stats/overview`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            
            if (data.success) {
                setStats(data.data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(form)
            });
            
            const data = await res.json();
            
            if (data.success) {
                setMessage('Task created successfully!');
                setShowCreateModal(false);
                resetForm();
                fetchTasks();
                fetchStats();
            } else {
                setMessage(data.message || 'Failed to create task');
            }
        } catch (error) {
            setMessage('Network error creating task');
        }
    };

    const handleAssignVolunteer = async (taskId, volunteerId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/assign`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ volunteerId })
            });
            
            const data = await res.json();
            
            if (data.success) {
                setMessage('Volunteer assigned successfully!');
                setShowAssignModal(false);
                fetchTasks();
                fetchStats();
            } else {
                setMessage(data.message || 'Failed to assign volunteer');
            }
        } catch (error) {
            setMessage('Network error assigning volunteer');
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const data = await res.json();
            
            if (data.success) {
                setMessage('Task deleted successfully!');
                fetchTasks();
                fetchStats();
            } else {
                setMessage(data.message || 'Failed to delete task');
            }
        } catch (error) {
            setMessage('Network error deleting task');
        }
    };

    const resetForm = () => {
        setForm({
            title: '',
            description: '',
            type: 'Emergency Response',
            priority: 'Medium',
            location: {
                address: '',
                city: '',
                state: '',
                zipCode: ''
            },
            requirements: {
                skills: [],
                minVolunteers: 1,
                maxVolunteers: 5
            },
            timeline: {
                estimatedStart: '',
                estimatedDuration: '',
                deadline: ''
            },
            disaster: '',
            resources: {
                provided: [],
                needed: []
            },
            safety: {
                riskLevel: 'Medium',
                safetyEquipment: [],
                safetyGuidelines: []
            },
            isUrgent: false,
            tags: []
        });
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Critical': return 'danger';
            case 'High': return 'warning';
            case 'Medium': return 'info';
            case 'Low': return 'success';
            default: return 'secondary';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return 'success';
            case 'In Progress': return 'info';
            case 'Assigned': return 'primary';
            case 'Pending': return 'warning';
            case 'Cancelled': return 'secondary';
            default: return 'secondary';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not set';
        try {
            return new Date(dateString).toLocaleDateString();
        } catch (error) {
            console.error('Error formatting date:', error);
            return 'Invalid date';
        }
    };

    if (loading) {
        return (
            <Container fluid>
                <div className="loading-container">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                    <p className="mt-3">Loading volunteer tasks...</p>
                </div>
            </Container>
        );
    }

    return (
        <Container fluid>
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>Volunteer Task Management</h1>
                        <p>Create, assign, and monitor tasks for volunteers</p>
                    </div>
                </Col>
            </Row>

            {message && (
                <Alert variant={message.includes('successfully') ? 'success' : 'danger'} 
                       dismissible onClose={() => setMessage('')}>
                    {message}
                </Alert>
            )}

            {/* Debug Info */}
            <Row className="mb-3">
                <Col>
                    <Alert variant="info">
                        <strong>Debug Info:</strong> Component loaded successfully. 
                        Tasks: {tasks.length}, Volunteers: {volunteers.length}, 
                        Disasters: {disasters.length}
                    </Alert>
                </Col>
            </Row>

            {/* Test Button */}
            <Row className="mb-3">
                <Col>
                    <Button variant="warning" onClick={() => setMessage('Test button clicked!')}>
                        Test Button - Click to verify component is working
                    </Button>
                </Col>
            </Row>

            {/* Statistics Cards */}
            <Row className="mb-4">
                <Col md={2}>
                    <Card className="stats-card">
                        <Card.Body className="text-center">
                            <h3 className="text-primary">{stats.total || 0}</h3>
                            <p className="mb-0">Total Tasks</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={2}>
                    <Card className="stats-card">
                        <Card.Body className="text-center">
                            <h3 className="text-warning">{stats.pending || 0}</h3>
                            <p className="mb-0">Pending</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={2}>
                    <Card className="stats-card">
                        <Card.Body className="text-center">
                            <h3 className="text-info">{stats.assigned || 0}</h3>
                            <p className="mb-0">Assigned</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={2}>
                    <Card className="stats-card">
                        <Card.Body className="text-center">
                            <h3 className="text-primary">{stats.inProgress || 0}</h3>
                            <p className="mb-0">In Progress</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={2}>
                    <Card className="stats-card">
                        <Card.Body className="text-center">
                            <h3 className="text-success">{stats.completed || 0}</h3>
                            <p className="mb-0">Completed</p>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={2}>
                    <Card className="stats-card">
                        <Card.Body className="text-center">
                            <h3 className="text-danger">{stats.overdue || 0}</h3>
                            <p className="mb-0">Overdue</p>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Action Buttons */}
            <Row className="mb-4">
                <Col>
                    <Button variant="primary" onClick={() => setShowCreateModal(true)} className="me-2">
                        <PlusCircle className="me-2" />Create New Task
                    </Button>
                    <Button variant="outline-primary" onClick={fetchTasks}>
                        <ArrowClockwise className="me-2" />Refresh
                    </Button>
                </Col>
            </Row>

            {/* Tasks Table */}
            <Card className="disasters-table-card">
                <Card.Body>
                    <h4 className="mb-3">All Tasks</h4>
                    {!Array.isArray(tasks) ? (
                        <div className="text-center py-5">
                            <h5 className="text-muted">Loading tasks...</h5>
                            <Spinner animation="border" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </Spinner>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="text-center py-5">
                            <h5 className="text-muted">No tasks found</h5>
                            <p className="text-muted">Create your first task to get started!</p>
                            <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                                <PlusCircle className="me-2" />Create First Task
                            </Button>
                        </div>
                    ) : (
                        <Table responsive className="disasters-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Type</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Location</th>
                                    <th>Deadline</th>
                                    <th>Assigned</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map((task, index) => {
                                    // Safety check for task object
                                    if (!task || typeof task !== 'object') {
                                        console.warn('Invalid task object at index:', index, task);
                                        return null;
                                    }
                                    
                                    return (
                                        <tr key={task._id || index}>
                                            <td>
                                                <div className="task-title">
                                                    <strong>{task.title || 'Untitled Task'}</strong>
                                                    {task.isUrgent && (
                                                        <ExclamationTriangle className="text-danger ms-2" />
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <Badge bg="secondary">{task.type || 'Unknown'}</Badge>
                                            </td>
                                            <td>
                                                <Badge bg={getPriorityColor(task.priority)}>
                                                    {task.priority || 'Medium'}
                                                </Badge>
                                            </td>
                                            <td>
                                                <Badge bg={getStatusColor(task.status)}>
                                                    {task.status || 'Pending'}
                                                </Badge>
                                            </td>
                                            <td>
                                                <div className="location-info">
                                                    <GeoAltFill className="me-1" />
                                                    {task.location?.city || 'N/A'}, {task.location?.state || 'N/A'}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="deadline-info">
                                                    <Calendar className="me-1" />
                                                    {formatDate(task.timeline?.deadline)}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="assigned-info">
                                                    {task.assignedVolunteers?.length || 0} / {task.requirements?.maxVolunteers || '∞'}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <Button 
                                                        variant="outline-primary" 
                                                        size="sm" 
                                                        onClick={() => {
                                                            setSelectedTask(task);
                                                            setShowViewModal(true);
                                                        }}
                                                        className="me-1"
                                                    >
                                                        <Eye />
                                                    </Button>
                                                    <Button 
                                                        variant="outline-success" 
                                                        size="sm" 
                                                        onClick={() => {
                                                            setSelectedTask(task);
                                                            setShowAssignModal(true);
                                                        }}
                                                        className="me-1"
                                                    >
                                                        <PersonPlus />
                                                    </Button>
                                                    <Button 
                                                        variant="outline-danger" 
                                                        size="sm" 
                                                        onClick={() => handleDeleteTask(task._id)}
                                                    >
                                                        <Trash />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>

            {/* Create Task Modal */}
            <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Create New Task</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleCreateTask}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Task Title *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={form.title}
                                        onChange={(e) => setForm({...form, title: e.target.value})}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Task Type *</Form.Label>
                                    <Form.Select
                                        value={form.type}
                                        onChange={(e) => setForm({...form, type: e.target.value})}
                                        required
                                    >
                                        <option value="Emergency Response">Emergency Response</option>
                                        <option value="Shelter Setup">Shelter Setup</option>
                                        <option value="Food Distribution">Food Distribution</option>
                                        <option value="Medical Support">Medical Support</option>
                                        <option value="Search & Rescue">Search & Rescue</option>
                                        <option value="Transportation">Transportation</option>
                                        <option value="Communication">Communication</option>
                                        <option value="Logistics">Logistics</option>
                                        <option value="Technical Support">Technical Support</option>
                                        <option value="Mental Health Support">Mental Health Support</option>
                                        <option value="Child Care">Child Care</option>
                                        <option value="Elder Care">Elder Care</option>
                                        <option value="Animal Rescue">Animal Rescue</option>
                                        <option value="Construction">Construction</option>
                                        <option value="Cleanup">Cleanup</option>
                                        <option value="Other">Other</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Description *</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                value={form.description}
                                onChange={(e) => setForm({...form, description: e.target.value})}
                                required
                            />
                        </Form.Group>

                        <Row>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Priority *</Form.Label>
                                    <Form.Select
                                        value={form.priority}
                                        onChange={(e) => setForm({...form, priority: e.target.value})}
                                        required
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Risk Level</Form.Label>
                                    <Form.Select
                                        value={form.safety.riskLevel}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            safety: {...form.safety, riskLevel: e.target.value}
                                        })}
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Extreme">Extreme</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Associated Disaster *</Form.Label>
                                    <Form.Select
                                        value={form.disaster}
                                        onChange={(e) => setForm({...form, disaster: e.target.value})}
                                        required
                                    >
                                        <option value="">Select Disaster</option>
                                        {disasters.map(disaster => (
                                            <option key={disaster._id} value={disaster._id}>
                                                {disaster.title} - {disaster.type}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Address *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={form.location.address}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            location: {...form.location, address: e.target.value}
                                        })}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={2}>
                                <Form.Group className="mb-3">
                                    <Form.Label>City *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={form.location.city}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            location: {...form.location, city: e.target.value}
                                        })}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={2}>
                                <Form.Group className="mb-3">
                                    <Form.Label>State *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={form.location.state}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            location: {...form.location, state: e.target.value}
                                        })}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={2}>
                                <Form.Group className="mb-3">
                                    <Form.Label>ZIP Code</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={form.location.zipCode}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            location: {...form.location, zipCode: e.target.value}
                                        })}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Estimated Start *</Form.Label>
                                    <Form.Control
                                        type="datetime-local"
                                        value={form.timeline.estimatedStart}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            timeline: {...form.timeline, estimatedStart: e.target.value}
                                        })}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Duration (hours) *</Form.Label>
                                    <Form.Control
                                        type="number"
                                        value={form.timeline.estimatedDuration}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            timeline: {...form.timeline, estimatedDuration: e.target.value}
                                        })}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Deadline *</Form.Label>
                                    <Form.Control
                                        type="datetime-local"
                                        value={form.timeline.deadline}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            timeline: {...form.timeline, deadline: e.target.value}
                                        })}
                                        required
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Min Volunteers</Form.Label>
                                    <Form.Control
                                        type="number"
                                        value={form.requirements.minVolunteers}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            requirements: {...form.requirements, minVolunteers: parseInt(e.target.value)}
                                        })}
                                        min="1"
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Max Volunteers</Form.Label>
                                    <Form.Control
                                        type="number"
                                        value={form.requirements.maxVolunteers}
                                        onChange={(e) => setForm({
                                            ...form, 
                                            requirements: {...form.requirements, maxVolunteers: parseInt(e.target.value)}
                                        })}
                                        min="1"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Check
                                type="checkbox"
                                label="Mark as Urgent"
                                checked={form.isUrgent}
                                onChange={(e) => setForm({...form, isUrgent: e.target.checked})}
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleCreateTask}>
                        Create Task
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Assign Volunteer Modal */}
            <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Assign Volunteer to Task</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedTask && (
                        <div>
                            <h6>Task: {selectedTask.title}</h6>
                            <p className="text-muted">{selectedTask.description}</p>
                            
                            <h6 className="mt-3">Available Volunteers:</h6>
                            <div className="volunteers-list">
                                {volunteers.map(volunteer => (
                                    <div key={volunteer._id} className="volunteer-item">
                                        <div className="volunteer-info">
                                            <strong>{volunteer.userId.firstName} {volunteer.userId.lastName}</strong>
                                            <small className="text-muted d-block">
                                                {volunteer.userId.email} • {volunteer.userId.location?.city || 'Location not set'}
                                            </small>
                                        </div>
                                        <Button 
                                            variant="outline-primary" 
                                            size="sm"
                                            onClick={() => handleAssignVolunteer(selectedTask._id, volunteer._id)}
                                        >
                                            Assign
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </Modal.Body>
            </Modal>

            {/* View Task Modal */}
            <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Task Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedTask && (
                        <div>
                            <Row>
                                <Col md={8}>
                                    <h5>{selectedTask.title}</h5>
                                    <p>{selectedTask.description}</p>
                                    
                                    <div className="task-meta mb-3">
                                        <Badge bg={getPriorityColor(selectedTask.priority)} className="me-2">
                                            {selectedTask.priority} Priority
                                        </Badge>
                                        <Badge bg={getStatusColor(selectedTask.status)} className="me-2">
                                            {selectedTask.status}
                                        </Badge>
                                        <Badge bg="secondary" className="me-2">
                                            {selectedTask.type}
                                        </Badge>
                                        {selectedTask.isUrgent && (
                                            <Badge bg="danger">Urgent</Badge>
                                        )}
                                    </div>

                                    <div className="task-details">
                                        <p><strong>Location:</strong> {selectedTask.location?.address || 'N/A'}, {selectedTask.location?.city || 'N/A'}, {selectedTask.location?.state || 'N/A'}</p>
                                        <p><strong>Start:</strong> {formatDate(selectedTask.timeline?.estimatedStart)}</p>
                                        <p><strong>Duration:</strong> {selectedTask.timeline?.estimatedDuration || 'N/A'} hours</p>
                                        <p><strong>Deadline:</strong> {formatDate(selectedTask.timeline?.deadline)}</p>
                                        <p><strong>Risk Level:</strong> {selectedTask.safety?.riskLevel || 'N/A'}</p>
                                    </div>
                                </Col>
                                <Col md={4}>
                                    <h6>Assigned Volunteers</h6>
                                    {selectedTask.assignedVolunteers && selectedTask.assignedVolunteers.length > 0 ? (
                                        selectedTask.assignedVolunteers.map((assignment, index) => (
                                            <div key={index} className="assigned-volunteer">
                                                <strong>
                                                    {assignment.volunteerId?.userId?.firstName || 'Unknown'} {assignment.volunteerId?.userId?.lastName || 'Volunteer'}
                                                </strong>
                                                <Badge bg={getStatusColor(assignment.status)} className="ms-2">
                                                    {assignment.status || 'Unknown'}
                                                </Badge>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-muted">No volunteers assigned</p>
                                    )}
                                </Col>
                            </Row>
                        </div>
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default AdminTasks;
