import React, { useState, useEffect } from 'react';
import { Container, Button, Badge } from 'react-bootstrap';
import './VolunteerDashboard.css';
import {
    PersonHeart, ListTask, PersonCircle, CheckCircleFill, XCircleFill,
    ClockFill, ShieldCheck, TelephoneFill, BoxArrowLeft, StarFill, GeoAltFill, CalendarFill, ArrowClockwise
} from 'react-bootstrap-icons';
import VolunteerProfile from './components/VolunteerProfile';
import VolunteerAssignedTasks from './components/VolunteerAssignedTasks';
import VolunteerEmergencyContacts from './components/VolunteerEmergencyContacts';

const VolunteerDashboard = ({ onLogout }) => {
    const [userName, setUserName] = useState('Volunteer Dashboard');
    const [userData, setUserData] = useState(null);
    const [volunteerData, setVolunteerData] = useState(null);
    const [view, setView] = useState('dashboard');
    const [loading, setLoading] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    useEffect(() => {
        fetchUserData();
        fetchVolunteerData();
    }, []);

    const fetchUserData = async () => {
        try {
            const raw = localStorage.getItem('userData');
            if (raw) {
                const u = JSON.parse(raw);
                const name = `${u.firstName || ''} ${u.lastName || ''}`.trim();
                if (name) setUserName(name);
                setUserData(u);
            }
        } catch (error) {
            console.error('Error parsing user data:', error);
        }
    };

    const fetchVolunteerData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/volunteers/profile/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            
            if (data.success) {
                setVolunteerData(data.data);
            } else {
                console.error('Failed to fetch volunteer data:', data.message);
            }
        } catch (error) {
            console.error('Error fetching volunteer data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Live assigned tasks for dashboard bottom section
    const [dashboardTasks, setDashboardTasks] = useState([]);

    const fetchDashboardTasks = async () => {
        try {
            const token = localStorage.getItem('token');
            const url = `${API_BASE_URL}/tasks/all`;
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setDashboardTasks(Array.isArray(data.data) ? data.data.slice(0,3) : []);
            }
        } catch (e) {
            // ignore errors for dashboard snippet
        }
    };

    useEffect(() => {
        fetchDashboardTasks();
    }, []);

    const volunteerTasks = [
        { title: 'View Assigned Tasks', text: 'See all tasks assigned to you.', icon: <ListTask />, onClick: () => setView('tasks') },
     //   { title: 'Accept/Decline Tasks', text: 'Review and respond to task assignments.', icon: <CheckCircleFill />, onClick: () => setView('manage-tasks') },
        { title: 'My Profile', text: 'Update your personal information and skills.', icon: <PersonCircle />, onClick: () => setView('profile') },
     //   { title: 'Task History', text: 'View your completed and declined tasks.', icon: <ClockFill />, onClick: () => setView('task-history') },
     //   { title: 'Skills & Certifications', text: 'Manage your qualifications and training.', icon: <ShieldCheck />, onClick: () => setView('skills') },
     //   { title: 'Availability Settings', text: 'Set your availability schedule.', icon: <CalendarFill />, onClick: () => setView('availability') },
        { title: 'Emergency Contacts', text: 'Manage your emergency contact information.', icon: <TelephoneFill />, onClick: () => setView('emergency-contacts') },
     //   { title: 'Performance Metrics', text: 'View your volunteer statistics and ratings.', icon: <StarFill />, onClick: () => setView('performance') },
    ];

    const handleTaskAction = (taskId, action) => {
        // This would integrate with backend API
        console.log(`Task ${taskId} ${action}`);
        // Update task status in real implementation
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'High': return 'danger';
            case 'Medium': return 'warning';
            case 'Low': return 'success';
            default: return 'secondary';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Accepted': return 'success';
            case 'Pending': return 'warning';
            case 'Completed': return 'info';
            case 'Declined': return 'secondary';
            default: return 'secondary';
        }
    };

    // Get real volunteer status
    const getVolunteerStatus = () => {
        if (!volunteerData) return 'Unknown';
        return volunteerData.status || 'Available';
    };

    // Get real performance rating
    const getPerformanceRating = () => {
        if (!volunteerData?.performance?.rating) return '0.0';
        return volunteerData.performance.rating.toFixed(1);
    };

    // Get real completed tasks count
    const getCompletedTasks = () => {
        if (!volunteerData?.performance?.completedTasks) return 0;
        return volunteerData.performance.completedTasks;
    };

    // Get real total hours
    const getTotalHours = () => {
        if (!volunteerData?.performance?.totalHours) return 0;
        return volunteerData.performance.totalHours;
    };

    // Get real skills from volunteer data
    const getVolunteerSkills = () => {
        if (!volunteerData?.skills || volunteerData.skills.length === 0) {
            return ['No skills listed'];
        }
        return volunteerData.skills.map(skill => skill.name);
    };

    const renderContent = () => {
        switch (view) {
            case 'profile':
                return <VolunteerProfile onProfileUpdate={fetchVolunteerData} />;
            case 'tasks':
                return <VolunteerAssignedTasks />;
            case 'emergency-contacts':
                return <VolunteerEmergencyContacts />;
            case 'dashboard':
            default:
                return (
                    <>
                        <header className="volunteer-dashboard-header">
                            <h1>Welcome back, {userName}!</h1>
                            <p>You're making a difference in your community. Here's what you can do today.</p>
                            <Button variant="outline-primary" className="refresh-button" onClick={fetchVolunteerData}>
                                <ArrowClockwise className="me-2" />
                                Refresh Data
                            </Button>
                        </header>

                        {/* Profile Summary Card */}
                        <div className="profile-summary-card">
                            <div className="profile-header">
                                <div className="profile-avatar">
                                    <PersonCircle style={{ fontSize: '60px' }} />
                                </div>
                                <div className="profile-info">
                                    <h3>{userName}</h3>
                                    <p className="profile-location">
                                        <GeoAltFill className="me-2" />
                                        {userData?.location?.city || 'Location not set'}
                                    </p>
                                    
                                </div>
                                <div className="profile-status">
                                    <Badge bg="success" className="status-badge">
                                        {getVolunteerStatus()}
                                    </Badge>
                                </div>
                            </div>
                            <div className="profile-skills">
                                <h6>Skills & Certifications:</h6>
                                <div className="skills-tags">
                                    {getVolunteerSkills().map((skill, index) => (
                                        <Badge key={index} bg="primary" className="skill-tag">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Dashboard Cards */}
                        <div className="volunteer-dashboard-cards">
                            {volunteerTasks.map((task, index) => (
                                <div key={index} className="volunteer-card" onClick={task.onClick}>
                                    <div className="card-icon">{task.icon}</div>
                                    <div className="card-title h5">{task.title}</div>
                                    <div className="card-text">{task.text}</div>
                                </div>
                            ))}
                        </div>

                        {/* Assigned Tasks Section */}
                        <section className="assigned-tasks-section">
                            <h2 className="section-title">Assigned Tasks</h2>
                            <div className="tasks-container">
                                {dashboardTasks.map((task) => {
                                    const priority = task.priority || 'Medium';
                                    const statusBadge = (() => {
                                        // show my per-assignment status if available
                                        const myAssignment = (task.assignedVolunteers || []).find(av => (av.volunteerId && (av.volunteerId.userId?._id === userData?._id)));
                                        const s = myAssignment?.status || task.status || 'Pending';
                                        switch (s) {
                                            case 'Accepted': return 'success';
                                            case 'Pending': return 'warning';
                                            case 'Completed': return 'info';
                                            case 'Declined': return 'secondary';
                                            case 'Assigned': return 'primary';
                                            case 'In Progress': return 'info';
                                            default: return 'secondary';
                                        }
                                    })();
                                    const locationText = `${task.location?.city || ''}${task.location?.state ? (task.location?.city ? ', ' : '') + task.location.state : ''}` || 'Location not set';
                                    const requiredSkills = (task.requirements?.skills || []).map(s => s.name);
                                    const deadline = task.timeline?.deadline ? new Date(task.timeline.deadline).toLocaleDateString() : 'Not set';
                                    const estimatedHours = task.timeline?.estimatedDuration || 0;
                                    return (
                                        <div key={task._id} className="task-card">
                                            <div className="task-header">
                                                <div className="task-title-section">
                                                    <h5 className="task-title">{task.title || 'Untitled Task'}</h5>
                                                    <div className="task-meta">
                                                        <Badge bg={getPriorityColor(priority)} className="priority-badge">
                                                            {priority} Priority
                                                        </Badge>
                                                        <Badge bg={statusBadge} className="status-badge">
                                                            {(task.assignedVolunteers?.find(av => av.volunteerId?.userId?._id === userData?._id)?.status) || task.status || 'Pending'}
                                                        </Badge>
                                                    </div>
                                                    {Array.isArray(task.assignedVolunteers) && task.assignedVolunteers.length > 0 && (
                                                        <div className="task-meta">
                                                            {task.assignedVolunteers.map((av, idx) => (
                                                                <Badge key={idx} bg="secondary" className="status-badge">
                                                                    {(av.volunteerId?.userId?.firstName || 'User') + ' ' + (av.volunteerId?.userId?.lastName || '')}: {av.status || 'Assigned'}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="task-location">
                                                    <GeoAltFill className="me-1" />
                                                    {locationText}
                                                </div>
                                            </div>
                                            
                                            <div className="task-details">
                                                <p className="task-description">{task.description || 'No description provided.'}</p>
                                                <div className="task-requirements">
                                                    <strong>Required Skills:</strong>
                                                    <div className="skills-required">
                                                        {requiredSkills.length > 0 ? requiredSkills.map((skill, index) => (
                                                            <Badge key={index} bg="light" text="dark" className="skill-badge">
                                                                {skill}
                                                            </Badge>
                                                        )) : (
                                                            <Badge bg="light" text="dark" className="skill-badge">Not specified</Badge>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="task-footer">
                                                    <div className="task-info">
                                                        <span className="deadline">
                                                            <CalendarFill className="me-1" />
                                                            Due: {deadline}
                                                        </span>
                                                        <span className="hours">
                                                            <ClockFill className="me-1" />
                                                            {estimatedHours} hours
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {dashboardTasks.length === 0 && (
                                    <div className="text-muted">No assigned tasks yet.</div>
                                )}
                            </div>
                        </section>
                    </>
                );
        }
    };

    if (loading) {
        return (
            <div className="volunteer-dashboard">
                <nav className="volunteer-sidebar">
                    <div className="volunteer-sidebar-header">
                        <PersonHeart className="icon" />
                        <span>{userName}</span>
                    </div>
                    <ul className="volunteer-nav-links">
                        <li><a href="#dashboard" className={view === 'dashboard' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('dashboard'); }}><i className="bi bi-grid-1x2-fill icon"></i> Dashboard</a></li>
                        <li><a href="#tasks" className={view === 'tasks' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('tasks'); }}><i className="bi bi-list-task icon"></i> My Tasks</a></li>
                        <li><a href="#emergency-contacts" className={view === 'emergency-contacts' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('emergency-contacts'); }}><i className="bi bi-telephone-fill icon"></i> Emergency Contacts</a></li>
                        <li><a href="#profile" className={view === 'profile' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('profile'); }}><i className="bi bi-person-circle icon"></i> Profile</a></li>
                    </ul>
                    <Button variant="danger" className="volunteer-logout-button" onClick={onLogout}>
                        <BoxArrowLeft className="me-2" />Logout
                    </Button>
                </nav>
                <main className="volunteer-main-content">
                    <Container fluid>
                        <div className="loading-container">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-2">Loading dashboard...</p>
                        </div>
                    </Container>
                </main>
            </div>
        );
    }

    return (
        <div className="volunteer-dashboard">
            {/* Sidebar Navigation */}
            <nav className="volunteer-sidebar">
                <div className="volunteer-sidebar-header">
                    <PersonHeart className="icon" />
                    <span>{userName}</span>
                </div>
                <ul className="volunteer-nav-links">
                    <li><a href="#dashboard" className={view === 'dashboard' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('dashboard'); }}><i className="bi bi-grid-1x2-fill icon"></i> Dashboard</a></li>
                    <li><a href="#tasks" className={view === 'tasks' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('tasks'); }}><i className="bi bi-list-task icon"></i> My Tasks</a></li>
                    <li><a href="#emergency-contacts" className={view === 'emergency-contacts' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('emergency-contacts'); }}><i className="bi bi-telephone-fill icon"></i> Emergency Contacts</a></li>
                    <li><a href="#profile" className={view === 'profile' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setView('profile'); }}><i className="bi bi-person-circle icon"></i> Profile</a></li>
                </ul>
                <Button variant="danger" className="volunteer-logout-button" onClick={onLogout}>
                    <BoxArrowLeft className="me-2" />Logout
                </Button>
            </nav>

            {/* Main Content */}
            <main className="volunteer-main-content">
                <Container fluid>
                    {renderContent()}
                </Container>
            </main>
        </div>
    );
};

export default VolunteerDashboard; 