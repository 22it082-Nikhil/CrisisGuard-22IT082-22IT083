import React, { useState } from 'react';
import { Container, Button } from 'react-bootstrap';
import './AdminDashboard.css'; // Import the CSS file
import { 
    HouseDoorFill, MegaphoneFill, ShieldFillPlus, BuildingFill, ExclamationTriangleFill, 
    HeartPulseFill, BoxSeam, TelephoneFill, Bank, GearFill, PeopleFill, ListTask, PersonBadge
} from 'react-bootstrap-icons';

// Import admin components
import DisasterManagement from './components/DisasterManagement';
import AdminShelters from './components/AdminShelters';
import AdminIncidents from './components/AdminIncidents';
import AdminResources from './components/AdminResources';
import AdminUsers from './components/AdminUsers';
import AdminSOSAlerts from './components/AdminSOSAlerts';
import AdminSOS from './components/AdminSOS';
import AdminVolunteers from './components/AdminVolunteers';
import AdminTasks from './components/AdminTasks';
import AdminEmergencyContacts from './components/AdminEmergencyContacts';
import AdminBankDetails from './components/admin/AdminBankDetails';

// We accept a prop called `onLogout`
const AdminDashboard = ({ onLogout }) => {
    const [currentView, setCurrentView] = useState('dashboard');

    const adminTasks = [
        { title: 'Post Disaster', text: 'Create and publish new disaster alerts.', icon: <MegaphoneFill />, action: () => setCurrentView('disasters') },
       // { title: 'Update Disaster', text: 'Edit existing disaster information.', icon: <MegaphoneFill />, action: () => setCurrentView('disasters') },
        { title: 'Post Shelter', text: 'Add new safe shelters to the map.', icon: <ShieldFillPlus />, action: () => setCurrentView('shelters') },
       // { title: 'Update Shelter', text: 'Modify details of existing shelters.', icon: <BuildingFill />, action: () => setCurrentView('shelters') },
        { title: 'View Incidents', text: 'Review incidents reported by users.', icon: <ExclamationTriangleFill />, action: () => setCurrentView('incidents') },
        { title: 'View SOS', text: 'Check and respond to SOS alerts.', icon: <HeartPulseFill />, action: () => setCurrentView('sos') },
        { title: 'View Resources', text: 'Manage available relief resources.', icon: <BoxSeam />, action: () => setCurrentView('resources') },
        { title: 'View Emergency Contacts', text: 'Access list of emergency contacts.', icon: <TelephoneFill />, action: () => setCurrentView('contacts') },
        { title: 'Manage Bank Details', text: 'Manage bank accounts for donations.', icon: <Bank />, action: () => setCurrentView('bank-details') },
        { title: 'View All Volunteers', text: 'See a complete list of volunteers.', icon: <PeopleFill />, action: () => setCurrentView('volunteers') },
        { title: 'View Volunteers Task', text: 'Monitor tasks assigned to volunteers.', icon: <ListTask />, action: () => setCurrentView('tasks') },
        { title: 'View User Details', text: 'Browse and manage user profiles.', icon: <PersonBadge />, action: () => setCurrentView('users') },
       // { title: 'Manage Bank Details', text: 'Manage bank accounts for donations.', icon: <Bank />, action: () => setCurrentView('bank-details') },
    ];

    const renderContent = () => {
        switch (currentView) {
            case 'disasters':
                return <DisasterManagement />;
            case 'shelters':
                return <AdminShelters />;
            case 'incidents':
                return <AdminIncidents />;
            case 'resources':
                return <AdminResources />;
            case 'users':
                return <AdminUsers />;
            case 'volunteers':
                return <AdminVolunteers />;
            case 'sos':
                return <AdminSOS />;
            case 'tasks':
                return <AdminTasks />;
            case 'contacts':
                return <AdminEmergencyContacts />;
            case 'donations':
            case 'bank-details':
                return <AdminBankDetails />;
            case 'dashboard':
            default:
                return (
                    <>
                        <header className="dashboard-header">
                            <h1>Welcome, Admin!</h1>
                            <p>From here, you can manage all aspects of the CrisisGuard platform.</p>
                        </header>
                        
                        <div className="dashboard-cards">
                            {adminTasks.map((task, index) => (
                                <div key={index} className="admin-card" onClick={task.action}>
                                    <div className="card-icon">{task.icon}</div>
                                    <div className="card-title h5">{task.title}</div>
                                    <div className="card-text">{task.text}</div>
                                </div>
                            ))}
                        </div>
                    </>
                );
        }
    };

    return (
        <div className="admin-dashboard">
            <AdminSOSAlerts />
            {/* Sidebar Navigation */}
            <nav className="sidebar">
                <div className="sidebar-header">
                    <HouseDoorFill className="icon" />
                    <span>Admin Panel</span>
                </div>
                <ul className="nav-links">
                    <li>
                        <a 
                            href="#dashboard" 
                            className={currentView === 'dashboard' ? 'active' : ''}
                            onClick={(e) => { e.preventDefault(); setCurrentView('dashboard'); }}
                        >
                            <i className="bi bi-grid-1x2-fill icon"></i> Dashboard
                        </a>
                    </li>
                    <li>
                        <a 
                            href="#disasters" 
                            className={currentView === 'disasters' ? 'active' : ''}
                            onClick={(e) => { e.preventDefault(); setCurrentView('disasters'); }}
                        >
                            <i className="bi bi-megaphone-fill icon"></i> Disasters
                        </a>
                    </li>
                    <li>
                        <a href="#shelters" className={currentView === 'shelters' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('shelters');}}>
                            <i className="bi bi-shield-fill-plus icon"></i> Shelters
                        </a>
                    </li>
                    <li>
                        <a href="#incidents" className={currentView === 'incidents' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('incidents');}}>
                            <i className="bi bi-exclamation-triangle-fill icon"></i> Incidents
                        </a>
                    </li>
                    <li>
                        <a href="#resources" className={currentView === 'resources' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('resources');}}>
                            <i className="bi bi-box-seam icon"></i> Resources
                        </a>
                    </li>
                    <li>
                        <a href="#users" className={currentView === 'users' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('users');}}>
                            <i className="bi bi-person-badge-fill icon"></i> Users
                        </a>
                    </li>
                    <li>
                        <a href="#volunteers" className={currentView === 'volunteers' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('volunteers');}}>
                            <i className="bi bi-people-fill icon"></i> Volunteers
                        </a>
                    </li>
                    <li>
                        <a href="#tasks" className={currentView === 'tasks' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('tasks');}}>
                            <i className="bi bi-list-task icon"></i> Volunteer Tasks
                        </a>
                    </li>
                    <li>
                        <a href="#donations" className={currentView === 'donations' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('donations');}}>
                            <i className="bi bi-bank-fill icon"></i> Donations
                        </a>
                    </li>
                    <li>
                        <a href="#contacts" className={currentView === 'contacts' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setCurrentView('contacts');}}>
                            <i className="bi bi-telephone-fill icon"></i> Emergency Contacts
                        </a>
                    </li>
                </ul>
                {/* The onClick event now calls the onLogout function */}
                <Button variant="light" className="logout-button" onClick={onLogout}>
                    <i className="bi bi-box-arrow-left me-2"></i>Logout
                </Button>
            </nav>

            {/* Main Content */}
            <main className="main-content">
                <Container fluid>
                    {renderContent()}
                </Container>
            </main>
        </div>
    );
};

export default AdminDashboard;
