import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Navbar, Nav, Container, Button, Card, Row, Col, Form, Modal, Carousel, Alert } from 'react-bootstrap';
import { ShieldCheck, PeopleFill, PersonHeart, BellFill, ArrowRightCircleFill } from 'react-bootstrap-icons';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Import all our components
import AdminDashboard from './AdminDashboard';
import PublicDashboard from './PublicDashboard';
import VolunteerDashboard from './VolunteerDashboard';

// Import local images
import earthquakeImg from './assets/earthquake.jpeg';
import floodImg from './assets/flood.jpeg';
import stromImg from './assets/strom.jpeg';
import wilfireImg from './assets/wilfire.jpeg';
import volunteerImg from './assets/volunteer.jpeg';

// --- Global Styles Component (No Changes) ---
const GlobalStyles = () => (
    <style type="text/css">{`
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap');
    body { font-family: 'Poppins', sans-serif; background-color: #f8f9fa; color: #343a40; }
    .navbar-brand { font-weight: 700; font-size: 1.8rem; color: #0d6efd !important; }
    .navbar-brand .icon { vertical-align: -2px; margin-right: 8px; }
    .hero-section { background-color: #ffffff; padding: 8rem 0; color: #343a40; }
    .hero-section h1 { font-size: 3.5rem; font-weight: 700; color: #0d6efd; }
    .hero-section p { font-size: 1.1rem; color: #6c757d; margin: 1.5rem 0 2rem; }
    .hero-carousel .carousel-item { border-radius: 15px; overflow: hidden; }
    .hero-carousel .carousel-item img { height: 450px; object-fit: cover; width: 100%; }
    .hero-carousel .carousel-caption { background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0) 100%); text-align: left; padding: 1.5rem; bottom: 0; left: 0; right: 0; }
    .hero-carousel .carousel-caption h3 { font-weight: 600; }
    .section-title { text-align: center; margin-bottom: 4rem; font-weight: 700; font-size: 2.5rem; position: relative; color: #343a40; }
    .section-title::after { content: ''; width: 80px; height: 4px; background-color: #0d6efd; position: absolute; bottom: -15px; left: 50%; transform: translateX(-50%); border-radius: 2px; }
    .role-card { border: none; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); transition: transform 0.3s ease, box-shadow 0.3s ease; text-align: center; padding: 2rem; background-color: #ffffff; }
    .role-card:hover { transform: translateY(-10px); box-shadow: 0 15px 40px rgba(13, 110, 253, 0.2); }
    .role-card .icon { font-size: 4rem; color: #0d6efd; margin-bottom: 1.5rem; }
    .alert-card { background-color: #fff; border-left: 5px solid #dc3545; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.08); padding: 1.5rem; margin-bottom: 1rem; transition: background-color 0.3s ease; }
    .alert-card:hover { background-color: #f1f3f5; }
    .alert-card .alert-title { font-weight: 600; color: #dc3545; }
    .footer { background-color: #343a40; color: white; padding: 3rem 0; }
    .footer a { color: #adb5bd; text-decoration: none; }
    .footer a:hover { color: #ffffff; }
    .contact-name { color: #adb5bd; font-weight: bold; }
    .btn-primary { background-color: #0d6efd; border-color: #0d6efd; padding: 0.75rem 1.5rem; font-weight: 600; border-radius: 50px; transition: background-color 0.3s ease, transform 0.3s ease; }
    .btn-primary:hover { background-color: #0b5ed7; border-color: #0a58ca; transform: translateY(-2px); }
    .btn-outline-dark { padding: 0.75rem 1.5rem; font-weight: 600; border-radius: 50px; border-width: 2px; }
    .modal-header { border-bottom: none; }
    .modal-footer { border-top: none; }
  `}</style>
);

// --- Homepage Components (No Changes) ---
const NavigationBar = ({ handleShow }) => ( <Navbar bg="light" expand="lg" fixed="top" className="shadow-sm"> <Container> <Navbar.Brand href="#home"> <ShieldCheck className="icon" /> CrisisGuard </Navbar.Brand> <Navbar.Toggle aria-controls="basic-navbar-nav" /> <Navbar.Collapse id="basic-navbar-nav"> <Nav className="ms-auto"> <Nav.Link href="#home" className="fw-bold">Home</Nav.Link> <Nav.Link href="#alerts" className="fw-bold">Alerts</Nav.Link> <Nav.Link href="#roles" className="fw-bold">Get Involved</Nav.Link> <Nav.Link href="#contact" className="fw-bold">Contact</Nav.Link> <Button variant="primary" onClick={() => handleShow('Login')} className="ms-lg-3">Login / Register</Button> </Nav> </Navbar.Collapse> </Container> </Navbar> );
const HeroSection = ({ handleShow }) => { const crisisScenarios = [ { img: floodImg, title: 'Flood Response', description: 'Coordinating rescue and relief efforts.' }, { img: wilfireImg, title: 'Wildfire Containment', description: 'Supporting firefighters and communities.' }, { img: earthquakeImg, title: 'Earthquake Recovery', description: 'Providing shelter, aid, and support.' }, { img: volunteerImg, title: 'Volunteer Aid', description: 'Mobilizing our network of volunteers.' } ]; return ( <div id="home" className="hero-section"> <Container> <Row className="align-items-center gy-5"> <Col lg={5}> <h1>Strength in Unity, Safety in Action.</h1> <p>CrisisGuard connects communities with the resources and volunteers they need to prepare for, respond to, and recover from disasters.</p> <div> <Button variant="primary" size="lg" className="me-3" onClick={() => handleShow('Login')}>Become a Volunteer</Button> <Button variant="outline-dark" size="lg" href="#alerts">View Alerts</Button> </div> </Col> <Col lg={7}> <Carousel className="hero-carousel shadow-lg"> {crisisScenarios.map((scenario, index) => ( <Carousel.Item key={index}> <img className="d-block w-100" src={scenario.img} alt={scenario.title} /> <Carousel.Caption><h3>{scenario.title}</h3><p>{scenario.description}</p></Carousel.Caption> </Carousel.Item> ))} </Carousel> </Col> </Row> </Container> </div> ); };
const RolesSection = ({ handleShow }) => ( <section id="roles" className="py-5"> <Container> <h2 className="section-title">How You Can Participate</h2> <Row className="g-4"> <Col md={4}><Card className="role-card"><Card.Body><PeopleFill className="icon" /><Card.Title as="h3" className="mb-3">For The Public</Card.Title><Card.Text>Access real-time alerts, safety guidelines, and report incidents in your area.</Card.Text><Button variant="outline-primary" onClick={() => handleShow('Login')}>View Dashboard <ArrowRightCircleFill className="ms-2" /></Button></Card.Body></Card></Col> <Col md={4}><Card className="role-card"><Card.Body><PersonHeart className="icon" /><Card.Title as="h3" className="mb-3">For Volunteers</Card.Title><Card.Text>Join a network of heroes. Sign up for missions, offer your skills, and make a direct impact.</Card.Text><Button variant="primary" onClick={() => handleShow('Login')}>Volunteer Login <ArrowRightCircleFill className="ms-2" /></Button></Card.Body></Card></Col> <Col md={4}><Card className="role-card"><Card.Body><ShieldCheck className="icon" /><Card.Title as="h3" className="mb-3">For Admins</Card.Title><Card.Text>Manage incidents, coordinate volunteer efforts, and disseminate critical information.</Card.Text><Button variant="outline-primary" onClick={() => handleShow('Login')}>Admin Login <ArrowRightCircleFill className="ms-2" /></Button></Card.Body></Card></Col> </Row> </Container> </section> );
const LatestAlerts = () => { const [alerts, setAlerts] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api'; const mapDisaster=(d)=>({ id: d._id, type: d.title || d.type || 'Disaster Alert', location: `${d.location?.city || ''}${d.location?.state ? ', '+d.location.state : ''}`, time: d.timeline?.startDate ? new Date(d.timeline.startDate).toLocaleString() : (d.createdAt ? new Date(d.createdAt).toLocaleString() : ''), severity: d.severity || 'Medium' }); const isActivePublic=(d)=> (d && (d.isPublic !== false) && (d.status === 'Active')); useEffect(()=>{ (async()=>{ try { setLoading(true); setError(''); const res = await fetch(`${API_BASE_URL}/disasters?limit=4&status=Active`); const data = await res.json(); if (data.success) { setAlerts((data.data || []).slice(0,4).map(mapDisaster)); } else { setError(data.message || 'Failed to fetch alerts'); } } catch(e){ setError('Network error'); } finally { setLoading(false); } })(); // Subscribe to SSE for live updates
 const es = new EventSource(`${API_BASE_URL}/disasters/stream`);
 es.addEventListener('disaster_created', (e)=>{ try{ const d = JSON.parse(e.data); if (!isActivePublic(d)) return; setAlerts(prev=>{ const next=[mapDisaster(d), ...prev.filter(x=>x.id!==d._id)]; return next.slice(0,4); }); }catch{} });
 es.addEventListener('disaster_updated', (e)=>{ try{ const d = JSON.parse(e.data); setAlerts(prev=>{ if (!isActivePublic(d)) { return prev.filter(x=> x.id!==d._id); } const exists = prev.some(x=> x.id===d._id); if (exists) { return prev.map(x=> x.id===d._id ? mapDisaster(d) : x); } else { const next=[mapDisaster(d), ...prev]; return next.slice(0,4); } }); }catch{} });
 es.addEventListener('disaster_deleted', (e)=>{ try{ const d = JSON.parse(e.data); setAlerts(prev=> prev.filter(x=> x.id!==d._id)); }catch{} });
 es.onerror = ()=>{};
 return ()=> es.close(); },[]); return ( <section id="alerts" className="py-5 bg-light"><Container><h2 className="section-title">Latest Alerts</h2><Row><Col lg={8} className="mx-auto">{loading ? (<div className="text-center py-4 text-primary">Loading...</div>) : error ? (<Alert variant="danger">{error}</Alert>) : alerts.map(alert => (<Card key={alert.id} className="alert-card"><Row className="align-items-center"><Col md={1} className="text-center d-none d-md-block"><BellFill size={30} className="text-danger"/></Col><Col md={8}><h5 className="alert-title mb-1">{alert.type}</h5><p className="mb-0 text-muted">{alert.location}</p></Col><Col md={3} className="text-md-end mt-2 mt-md-0"><small>{alert.time}</small><div className={`fw-bold text-${alert.severity === 'High' ? 'danger' : alert.severity === 'Medium' ? 'warning' : 'success'}`}>{alert.severity}</div></Col></Row></Card>))}</Col></Row><div className="text-center mt-4"><Button variant="primary">View All Alerts</Button></div></Container></section> ); };
const Footer = () => ( <footer id="contact" className="footer"><Container><Row><Col md={4} className="mb-3"><h5><ShieldCheck className="icon" /> CrisisGuard</h5><ul className="list-unstyled"><li><a href="">Building resilient communities through technology and collaboration.</a></li></ul></Col><Col md={2} className="mb-3"><h6>Quick Links</h6><ul className="list-unstyled"><li><a href="#home">Home</a></li><li><a href="#alerts">Alerts</a></li><li><a href="#roles">Get Involved</a></li></ul></Col><Col md={3} className="mb-3"><h6>Legal</h6><ul className="list-unstyled"><li><a href="#privacy">Privacy Policy</a></li><li><a href="#terms">Terms of Service</a></li></ul></Col><Col md={3} className="mb-3"><h6>Contact Us</h6><ul className="list-unstyled"><li><a href="">contact@crisisguard.org</a></li><li><a href="">00000-00000</a></li></ul></Col></Row><div className="text-center mt-4 border-top border-secondary pt-3"><p className="mb-0 text-muted">&copy; {new Date().getFullYear()} CrisisGuard. All Rights Reserved.</p></div></Container></footer> );

// --- Login Modal with Multi-Role Logic ---
const AuthModal = ({ show, handleClose, onLogin, onRegister }) => {
    const [mode, setMode] = useState('Login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState('public');
    const [error, setError] = useState('');
    const isLogin = mode === 'Login';

    const handleLoginAttempt = (e) => {
        e.preventDefault();
        setError('');
        if (isLogin) {
            onLogin(email, password, (err) => {
                if (err) setError(err);
            });
        } else {
            onRegister({ fullName, email, password, role }, (err) => {
                if (err) setError(err);
            });
        }
    };

    const switchMode = () => {
        setMode(isLogin ? 'Register' : 'Login');
        setError('');
        setEmail('');
        setPassword('');
    };

    return ( <Modal show={show} onHide={handleClose} centered> <Modal.Header closeButton><Modal.Title>{isLogin ? 'Login' : 'Create an Account'}</Modal.Title></Modal.Header> <Modal.Body> {error && <Alert variant="danger">{error}</Alert>} <Form onSubmit={handleLoginAttempt}> {!isLogin && (<Form.Group className="mb-3"><Form.Label>Full Name</Form.Label><Form.Control type="text" placeholder="Enter your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></Form.Group>)} <Form.Group className="mb-3"><Form.Label>Email address</Form.Label><Form.Control type="email" placeholder="Enter email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Form.Group> <Form.Group className="mb-3"><Form.Label>Password</Form.Label><Form.Control type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Form.Group> {!isLogin && (<Form.Group className="mb-3"><Form.Label>I am a...</Form.Label><Form.Select value={role} onChange={(e) => setRole(e.target.value)} required><option value="public">Member of the Public</option><option value="volunteer">Volunteer</option></Form.Select></Form.Group>)} <Button variant="primary" type="submit" className="w-100">{isLogin ? 'Login' : 'Register'}</Button> </Form> </Modal.Body> <Modal.Footer className="justify-content-center"> {isLogin ? "Don't have an account?" : "Already have an account?"} <Button variant="link" onClick={switchMode}>{isLogin ? 'Sign Up' : 'Login'}</Button> </Modal.Footer> </Modal> );
};

// --- Main App Component with Multi-Role Routing Logic ---
export default function App() {
  // State now holds the role of the logged-in user
  const [userRole, setUserRole] = useState(null); // null, 'admin', 'public', or 'volunteer'
  const [showModal, setShowModal] = useState(false);

  // Check for existing login on app load
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    
    if (token && role) {
      setUserRole(role);
    }
  }, []);

  // --- Backend API Integration ---
  const API_BASE_URL = 'http://localhost:5050/api';

  // --- Unified Login Handler ---
  const handleLogin = async (email, password, callback) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        // Store token in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('userRole', data.user.role);
        localStorage.setItem('userData', JSON.stringify(data.user));
        
        setUserRole(data.user.role);
        setShowModal(false);
      } else {
        callback(data.message || 'Login failed. Please try again.');
      }
    } catch (error) {
      console.error('Login error:', error);
      callback('Network error. Please check your connection.');
    }
  };

  // --- Unified Register Handler ---
  const handleRegister = async ({ fullName, email, password, role }, callback) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, email, password, role }),
      });
      const data = await response.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userRole', data.user.role);
        localStorage.setItem('userData', JSON.stringify(data.user));
        setUserRole(data.user.role);
        setShowModal(false);
      } else {
        callback(data.message || 'Registration failed.');
      }
    } catch (error) {
      console.error('Register error:', error);
      callback('Network error. Please check your connection.');
    }
  };

  // --- Unified Logout Handler ---
  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    
    setUserRole(null); // Reset user role to log out
  };

  const handleShowModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  // --- Conditional Rendering Logic ---
  const renderContent = () => {
    switch (userRole) {
      case 'admin':
        return <AdminDashboard onLogout={handleLogout} />;
      case 'public':
        return <PublicDashboard onLogout={handleLogout} />;
      case 'volunteer':
        return <VolunteerDashboard onLogout={handleLogout} />;
      default:
        // Render the homepage if no one is logged in
        return (
          <>
            <NavigationBar handleShow={handleShowModal} />
            <main>
              <HeroSection handleShow={handleShowModal} />
              <RolesSection handleShow={handleShowModal} />
              <LatestAlerts />
            </main>
            <Footer />
            {/* The AuthModal now uses the unified auth functions */}
            <AuthModal show={showModal} handleClose={handleCloseModal} onLogin={handleLogin} onRegister={handleRegister} />
          </>
        );
    }
  };

  return (
    <>
      <GlobalStyles />
      {renderContent()}
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}
