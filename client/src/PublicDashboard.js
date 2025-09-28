import React, { useState, useEffect } from 'react';
import { Container, Button } from 'react-bootstrap';
import './PublicDashboard.css'; // Import the new CSS file
import {
    PersonCircle, Tsunami, HouseHeartFill, HeartPulseFill, HeartPulse, ExclamationTriangleFill,
    PencilSquare, BoxArrowUp, BoxSeam, Boxes, CashCoin, TelephoneFill, BoxArrowLeft, Newspaper
} from 'react-bootstrap-icons';
import PublicDisasters from './components/PublicDisasters';
import PublicShelters from './components/PublicShelters';
import PublicProfile from './components/PublicProfile';
import PublicIncidents from './components/PublicIncidents';
import PublicResources from './components/PublicResources';
import PublicAllResources from './components/PublicAllResources';
import PublicSOS from './components/PublicSOS';
import DisasterAlerts from './components/DisasterAlerts';
import PublicEmergencyContacts from './components/PublicEmergencyContacts';
import DonationComponent from './components/DonationComponent';

const PublicDashboard = ({ onLogout }) => {
    const [userName, setUserName] = useState('My Dashboard');
    useEffect(() => {
        try {
            const raw = localStorage.getItem('userData');
            if (raw) {
                const u = JSON.parse(raw);
                const name = `${u.firstName || ''} ${u.lastName || ''}`.trim();
                if (name) setUserName(name);
            }
        } catch {}
    }, []);
    const [view, setView] = useState('dashboard');

    const publicTasks = [
        { title: 'View Disasters', text: 'See active disaster alerts and info.', icon: <Tsunami />, onClick: () => setView('disasters') },
        { title: 'Live News', text: 'Stay informed with latest news updates.', icon: <Newspaper />, onClick: () => setView('alerts') },
        { title: 'View Shelters', text: 'Find nearby safe shelters.', icon: <HouseHeartFill />, onClick: () => setView('shelters') },
        { title: 'Post SOS', text: 'Send an emergency alert for help.', icon: <HeartPulseFill />, onClick: () => setView('sos') },
       // { title: 'View My SOS', text: 'Check the status of your SOS alerts.', icon: <HeartPulse />, onClick: () => setView('sos') },
        { title: 'Post Incident', text: 'Report a new incident in your area.', icon: <ExclamationTriangleFill />, onClick: () => setView('incidents') },
       // { title: 'Manage Incidents', text: 'Update or view your reported incidents.', icon: <PencilSquare />, onClick: () => setView('incidents') },
        { title: 'Post Resources', text: 'Offer resources you can provide.', icon: <BoxArrowUp />, onClick: () => setView('resources') },
       // { title: 'Manage Resources', text: 'View or update your offered resources.', icon: <BoxSeam />, onClick: () => setView('resources') },
        { title: 'View All Resources', text: 'See all available community resources.', icon: <Boxes />, onClick: () => setView('view-all-resources') },
        { title: 'Make a Donation', text: 'See how donation funds are being used.', icon: <CashCoin />, onClick: () => setView('view-donations') },
        { title: 'Emergency Contacts', text: 'View a list of important contacts.', icon: <TelephoneFill />, onClick: () => setView('emergency-contacts') },
        { title: 'My Profile', text: 'Update your personal information.', icon: <PersonCircle />, onClick: () => setView('profile') },
    ];

    const renderContent = () => {
        switch (view) {
            case 'disasters':
                return <PublicDisasters />;
            case 'alerts':
                return <DisasterAlerts />;
            case 'shelters':
                return <PublicShelters />;
            case 'incidents':
                return <PublicIncidents />;
            case 'sos':
                return <PublicSOS />;
            case 'profile':
                return <PublicProfile />;
            case 'resources':
                return <PublicResources />;
            case 'emergency-contacts':
                return <PublicEmergencyContacts />;
            case 'view-donations':
                return <DonationComponent />;
            case 'view-all-resources':
                return <PublicAllResources />;
            default:
                return (
                    <>
                        <header className="public-dashboard-header">
                            <h1>Welcome Back!</h1>
                            <p>Here you can find help, offer support, and stay informed.</p>
                        </header>
                        
                        <div className="public-dashboard-cards">
                            {publicTasks.map((task, index) => (
                                <div key={index} className="public-card" onClick={task.onClick}>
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
        <div className="public-dashboard">
            {/* Sidebar Navigation */}
            <nav className="public-sidebar">
                <div className="public-sidebar-header">
                    <PersonCircle className="icon" />
                    <span>{userName}</span>
                </div>
                <ul className="public-nav-links">
                    <li><a href="#dashboard" className={view==='dashboard'?'active':''} onClick={(e)=>{e.preventDefault();setView('dashboard');}}><i className="bi bi-grid-1x2-fill icon"></i> Dashboard</a></li>
                    <li><a href="#disasters" className={view==='disasters'?'active':''} onClick={(e)=>{e.preventDefault();setView('disasters');}}><i className="bi bi-tsunami icon"></i> Disasters</a></li>
                    <li><a href="#alerts" className={view==='alerts'?'active':''} onClick={(e)=>{e.preventDefault();setView('alerts');}}><i className="bi bi-newspaper icon"></i> Live News</a></li>
                    <li><a href="#shelters" className={view==='shelters'?'active':''} onClick={(e)=>{e.preventDefault();setView('shelters');}}><i className="bi bi-house-heart-fill icon"></i> Shelters</a></li>
                    <li><a href="#incidents" className={view==='incidents'?'active':''} onClick={(e)=>{e.preventDefault();setView('incidents');}}><i className="bi bi-exclamation-triangle-fill icon"></i> Incidents</a></li>
                    <li><a href="#resources" className={view==='resources'?'active':''} onClick={(e)=>{e.preventDefault();setView('resources');}}><i className="bi bi-box-seam icon"></i> Resources</a></li>
                    <li><a href="#profile" className={view==='profile'?'active':''} onClick={(e)=>{e.preventDefault();setView('profile');}}><i className="bi bi-person-circle icon"></i> My Profile</a></li>
                    <li><a href="#emergency-contacts" className={view==='emergency-contacts'?'active':''} onClick={(e)=>{e.preventDefault();setView('emergency-contacts');}}><i className="bi bi-telephone-fill icon"></i> Emergency Contacts</a></li>
                </ul>
                <Button variant="danger" className="public-logout-button" onClick={onLogout}>
                    <BoxArrowLeft className="me-2" />Logout
                </Button>
            </nav>

            {/* Main Content */}
            <main className="public-main-content">
                <Container fluid>
                    {renderContent()}
                </Container>
            </main>
        </div>
    );
};

export default PublicDashboard;
