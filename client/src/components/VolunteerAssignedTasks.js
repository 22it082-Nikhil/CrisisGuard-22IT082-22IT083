import React, { useEffect, useState, useMemo } from 'react';
import { Container, Row, Col, Badge, Button, Alert, Spinner } from 'react-bootstrap';
import { GeoAltFill, CalendarFill, ClockFill, CheckCircleFill, XCircleFill, StarFill } from 'react-bootstrap-icons';

const VolunteerAssignedTasks = () => {
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [tasks, setTasks] = useState([]);
    const [volunteerId, setVolunteerId] = useState(null);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    useEffect(() => {
        const bootstrap = async () => {
            try {
                setLoading(true);
                setMessage('');
                const token = localStorage.getItem('token');
                if (!token) {
                    setMessage('Please login to view your tasks.');
                    setLoading(false);
                    return;
                }
                // get volunteer profile to obtain volunteerId
                const profileRes = await fetch(`${API_BASE_URL}/volunteers/profile/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const profileData = await profileRes.json();
                if (!profileData.success) {
                    setMessage(profileData.message || 'Failed to load profile');
                    setLoading(false);
                    return;
                }
                const vId = profileData.data?._id;
                setVolunteerId(vId || null);

                // get assigned tasks (server filters to this volunteer)
                const tasksRes = await fetch(`${API_BASE_URL}/tasks`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const tasksJson = await tasksRes.json();
                if (tasksJson.success) {
                    setTasks(Array.isArray(tasksJson.data) ? tasksJson.data : []);
                } else {
                    setMessage(tasksJson.message || 'Failed to load tasks');
                }
            } catch (e) {
                setMessage('Network error while loading tasks');
            } finally {
                setLoading(false);
            }
        };
        bootstrap();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'High': return 'danger';
            case 'Medium': return 'warning';
            case 'Low': return 'success';
            case 'Critical': return 'danger';
            default: return 'secondary';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Accepted': return 'success';
            case 'Assigned': return 'primary';
            case 'Pending': return 'warning';
            case 'In Progress': return 'info';
            case 'Completed': return 'success';
            case 'Declined': return 'secondary';
            default: return 'secondary';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not set';
        try {
            return new Date(dateString).toLocaleString();
        } catch {
            return 'Invalid date';
        }
    };

    const getMyAssignmentStatus = (task) => {
        if (!volunteerId) return task.status || 'Pending';
        const a = (task.assignedVolunteers || []).find(x => x.volunteerId?.toString?.() === volunteerId || x.volunteerId === volunteerId || x.volunteerId?._id === volunteerId);
        return a?.status || task.status || 'Pending';
    };

    const canRespond = (task) => {
        const s = getMyAssignmentStatus(task);
        return s === 'Assigned' || s === 'Pending';
    };

    const updateLocalTaskStatus = (taskId, newStatus) => {
        setTasks(prev => prev.map(t => {
            if ((t._id || '') !== taskId) return t;
            const updated = { ...t };
            updated.assignedVolunteers = (updated.assignedVolunteers || []).map(av => {
                if (volunteerId && (av.volunteerId?.toString?.() === volunteerId || av.volunteerId === volunteerId || av.volunteerId?._id === volunteerId)) {
                    return { ...av, status: newStatus };
                }
                return av;
            });
            // optionally reflect top-level status if relevant
            if (newStatus === 'Accepted' && updated.status === 'Assigned') {
                // keep as Assigned until progress begins
            }
            if (newStatus === 'Declined') {
                // leave task status as-is; admin can see per-volunteer status
            }
            return updated;
        }));
    };

    const respondToTask = async (taskId, action) => {
        try {
            const token = localStorage.getItem('token');
            if (!volunteerId) {
                setMessage('Volunteer profile not found.');
                return;
            }
            const status = action === 'accept' ? 'Accepted' : 'Declined';
            const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/volunteer/${volunteerId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ status })
            });
            const json = await res.json();
            if (json.success) {
                updateLocalTaskStatus(taskId, status);
                setMessage(`Task ${status.toLowerCase()} successfully.`);
            } else {
                setMessage(json.message || 'Failed to update task status');
            }
        } catch {
            setMessage('Network error updating task status');
        }
    };

    if (loading) {
        return (
            <Container fluid>
                <div className="loading-container">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                </div>
            </Container>
        );
    }

    return (
        <Container fluid>
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>My Assigned Tasks</h1>
                        <p>Review assignments and respond to new tasks.</p>
                    </div>
                </Col>
            </Row>

            {message && (
                <Row className="mb-3"><Col><Alert variant={message.includes('success') ? 'success' : 'info'} dismissible onClose={() => setMessage('')}>{message}</Alert></Col></Row>
            )}

            <section className="assigned-tasks-section">
                
                <div className="tasks-container">
                    {tasks.length === 0 && (
                        <div className="text-muted">No tasks assigned yet.</div>
                    )}
                    {tasks.map(task => {
                        const myStatus = getMyAssignmentStatus(task);
                        return (
                            <div key={task._id} className="task-card">
                                <div className="task-header">
                                    <div className="task-title-section">
                                        <h5 className="task-title">{task.title || 'Untitled Task'}</h5>
                                        <div className="task-meta">
                                            <Badge bg={getPriorityColor(task.priority)} className="priority-badge">{task.priority || 'Medium'}</Badge>
                                            <Badge bg={getStatusColor(myStatus)} className="status-badge">{myStatus}</Badge>
                                        </div>
                                    </div>
                                    <div className="task-location">
                                        <GeoAltFill className="me-1" />
                                        {task.location?.city || 'N/A'}, {task.location?.state || ''}
                                    </div>
                                </div>
                                <div className="task-details">
                                    <p className="task-description">{task.description || 'No description provided.'}</p>
                                    <div className="task-requirements">
                                        <strong>Required Skills:</strong>
                                        <div className="skills-required">
                                            {(task.requirements?.skills || []).map((s, idx) => (
                                                <Badge key={idx} bg="light" text="dark" className="skill-badge">{s.name}{s.level ? ` (${s.level})` : ''}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="task-footer">
                                        <div className="task-info">
                                            <span className="deadline">
                                                <CalendarFill className="me-1" />
                                                Due: {formatDate(task.timeline?.deadline)}
                                            </span>
                                            <span className="hours">
                                                <ClockFill className="me-1" />
                                                {task.timeline?.estimatedDuration || 0} hours
                                            </span>
                                        </div>
                                        {canRespond(task) && (
                                            <div className="task-actions">
                                                <Button variant="success" size="sm" className="me-2" onClick={() => respondToTask(task._id, 'accept')}>
                                                    <CheckCircleFill className="me-1" /> Accept
                                                </Button>
                                                <Button variant="outline-danger" size="sm" onClick={() => respondToTask(task._id, 'decline')}>
                                                    <XCircleFill className="me-1" /> Decline
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </Container>
    );
};

export default VolunteerAssignedTasks;
