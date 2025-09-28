import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge, ListGroup } from 'react-bootstrap';
import { PersonCircle, PencilSquare, CheckLg, XCircle } from 'react-bootstrap-icons';
import './DisasterManagement.css';

const VolunteerProfile = ({ onProfileUpdate }) => {
    const [user, setUser] = useState(null);
    const [volunteer, setVolunteer] = useState(null);
    const [edit, setEdit] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        location: {
            address: '',
            city: '',
            state: '',
            zipCode: ''
        },
        emergencyContacts: [],
        skills: [],
        specializations: [],
        availability: {
            isAvailable: true,
            emergencyAvailability: true
        },
        preferences: {
            maxDistance: 50,
            maxHoursPerWeek: 20
        }
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/volunteers/profile/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            
            if (data.success) {
                setVolunteer(data.data);
                setUser(data.data.userId);
                
                // Initialize form with current data
                setForm({
                    firstName: data.data.userId.firstName || '',
                    lastName: data.data.userId.lastName || '',
                    email: data.data.userId.email || '',
                    phone: data.data.userId.phone || '',
                    location: {
                        address: data.data.userId.location?.address || '',
                        city: data.data.userId.location?.city || '',
                        state: data.data.userId.location?.state || '',
                        zipCode: data.data.userId.location?.zipCode || ''
                    },
                    emergencyContacts: data.data.userId.emergencyContacts || [],
                    skills: data.data.skills || [],
                    specializations: data.data.specializations || [],
                    availability: {
                        isAvailable: data.data.availability?.isAvailable ?? true,
                        emergencyAvailability: data.data.availability?.emergencyAvailability ?? true
                    },
                    preferences: {
                        maxDistance: data.data.preferences?.maxDistance || 50,
                        maxHoursPerWeek: data.data.preferences?.maxHoursPerWeek || 20
                    }
                });
            } else {
                setMessage(data.message || 'Failed to fetch profile');
            }
        } catch (e) {
            setMessage('Network error fetching profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setMessage('');
            
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/volunteers/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(form)
            });
            
            const data = await res.json();
            
            if (data.success) {
                setMessage('Profile updated successfully!');
                setEdit(false);
                fetchProfile(); // Refresh data
                
                // Update localStorage with new user data
                const userData = JSON.parse(localStorage.getItem('userData') || '{}');
                userData.firstName = form.firstName;
                userData.lastName = form.lastName;
                userData.email = form.email;
                userData.phone = form.phone;
                userData.location = form.location;
                userData.emergencyContacts = form.emergencyContacts;
                localStorage.setItem('userData', JSON.stringify(userData));
                onProfileUpdate(); // Call the callback to refresh dashboard
            } else {
                setMessage(data.message || 'Failed to update profile');
            }
        } catch (e) {
            setMessage('Network error updating profile');
        } finally {
            setSaving(false);
        }
    };

    const addEmergencyContact = () => {
        setForm(prev => ({
            ...prev,
            emergencyContacts: [...prev.emergencyContacts, { name: '', relationship: '', phone: '', email: '' }]
        }));
    };

    const removeEmergencyContact = (index) => {
        setForm(prev => ({
            ...prev,
            emergencyContacts: prev.emergencyContacts.filter((_, i) => i !== index)
        }));
    };

    const updateEmergencyContact = (index, field, value) => {
        setForm(prev => ({
            ...prev,
            emergencyContacts: prev.emergencyContacts.map((contact, i) => 
                i === index ? { ...contact, [field]: value } : contact
            )
        }));
    };

    const addSkill = () => {
        setForm(prev => ({
            ...prev,
            skills: [...prev.skills, { name: '', level: 'Beginner', certified: false }]
        }));
    };

    const removeSkill = (index) => {
        setForm(prev => ({
            ...prev,
            skills: prev.skills.filter((_, i) => i !== index)
        }));
    };

    const updateSkill = (index, field, value) => {
        setForm(prev => ({
            ...prev,
            skills: prev.skills.map((skill, i) => 
                i === index ? { ...skill, [field]: value } : skill
            )
        }));
    };

    const addSpecialization = () => {
        setForm(prev => ({
            ...prev,
            specializations: [...prev.specializations, '']
        }));
    };

    const removeSpecialization = (index) => {
        setForm(prev => ({
            ...prev,
            specializations: prev.specializations.filter((_, i) => i !== index)
        }));
    };

    const updateSpecialization = (index, value) => {
        setForm(prev => ({
            ...prev,
            specializations: prev.specializations.map((spec, i) => 
                i === index ? value : spec
            )
        }));
    };

    if (loading) {
        return (
            <Container fluid>
                <div className="loading-container">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </Container>
        );
    }

    return (
        <Container fluid>
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>My Profile</h1>
                        <p>Manage your volunteer profile and personal information</p>
                    </div>
                </Col>
            </Row>

            {message && (
                <Alert variant={message.includes('successfully') ? 'success' : 'danger'} 
                       dismissible onClose={() => setMessage('')}>
                    {message}
                </Alert>
            )}

            <Row>
                <Col lg={8}>
                    <Card className="disasters-table-card">
                        <Card.Body>
                            <h4 className="text-center mb-4">Profile Information</h4>
                            
                            {edit ? (
                                <Form>
                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>First Name</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={form.firstName}
                                                    onChange={(e) => setForm({...form, firstName: e.target.value})}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Last Name</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={form.lastName}
                                                    onChange={(e) => setForm({...form, lastName: e.target.value})}
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Email</Form.Label>
                                                <Form.Control
                                                    type="email"
                                                    value={form.email}
                                                    onChange={(e) => setForm({...form, email: e.target.value})}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Phone</Form.Label>
                                                <Form.Control
                                                    type="tel"
                                                    value={form.phone}
                                                    onChange={(e) => setForm({...form, phone: e.target.value})}
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={12}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Address</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={form.location.address}
                                                    onChange={(e) => setForm({
                                                        ...form, 
                                                        location: {...form.location, address: e.target.value}
                                                    })}
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>City</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={form.location.city}
                                                    onChange={(e) => setForm({
                                                        ...form, 
                                                        location: {...form.location, city: e.target.value}
                                                    })}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>State</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    value={form.location.state}
                                                    onChange={(e) => setForm({
                                                        ...form, 
                                                        location: {...form.location, state: e.target.value}
                                                    })}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={4}>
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

                                    <hr />

                                    <h5>Skills & Certifications</h5>
                                    {form.skills.map((skill, index) => (
                                        <Row key={index} className="mb-3">
                                            <Col md={4}>
                                                <Form.Control
                                                    placeholder="Skill name"
                                                    value={skill.name}
                                                    onChange={(e) => updateSkill(index, 'name', e.target.value)}
                                                />
                                            </Col>
                                            <Col md={3}>
                                                <Form.Select
                                                    value={skill.level}
                                                    onChange={(e) => updateSkill(index, 'level', e.target.value)}
                                                >
                                                    <option value="Beginner">Beginner</option>
                                                    <option value="Intermediate">Intermediate</option>
                                                    <option value="Advanced">Advanced</option>
                                                    <option value="Expert">Expert</option>
                                                </Form.Select>
                                            </Col>
                                            <Col md={3}>
                                                <Form.Check
                                                    type="checkbox"
                                                    label="Certified"
                                                    checked={skill.certified}
                                                    onChange={(e) => updateSkill(index, 'certified', e.target.checked)}
                                                />
                                            </Col>
                                            <Col md={2}>
                                                <Button variant="outline-danger" size="sm" onClick={() => removeSkill(index)}>
                                                    Remove
                                                </Button>
                                            </Col>
                                        </Row>
                                    ))}
                                    <Button variant="outline-primary" size="sm" onClick={addSkill} className="mb-3">
                                        Add Skill
                                    </Button>

                                    <h5>Specializations</h5>
                                    {form.specializations.map((spec, index) => (
                                        <Row key={index} className="mb-2">
                                            <Col md={10}>
                                                <Form.Control
                                                    placeholder="Specialization"
                                                    value={spec}
                                                    onChange={(e) => updateSpecialization(index, e.target.value)}
                                                />
                                            </Col>
                                            <Col md={2}>
                                                <Button variant="outline-danger" size="sm" onClick={() => removeSpecialization(index)}>
                                                    Remove
                                                </Button>
                                            </Col>
                                        </Row>
                                    ))}
                                    <Button variant="outline-primary" size="sm" onClick={addSpecialization} className="mb-3">
                                        Add Specialization
                                    </Button>

                                    <hr />

                                    <h5>Emergency Contacts</h5>
                                    {form.emergencyContacts.map((contact, index) => (
                                        <Row key={index} className="mb-3">
                                            <Col md={3}>
                                                <Form.Control
                                                    placeholder="Name"
                                                    value={contact.name}
                                                    onChange={(e) => updateEmergencyContact(index, 'name', e.target.value)}
                                                />
                                            </Col>
                                            <Col md={3}>
                                                <Form.Control
                                                    placeholder="Relationship"
                                                    value={contact.relationship}
                                                    onChange={(e) => updateEmergencyContact(index, 'relationship', e.target.value)}
                                                />
                                            </Col>
                                            <Col md={3}>
                                                <Form.Control
                                                    placeholder="Phone"
                                                    value={contact.phone}
                                                    onChange={(e) => updateEmergencyContact(index, 'phone', e.target.value)}
                                                />
                                            </Col>
                                            <Col md={2}>
                                                <Form.Control
                                                    placeholder="Email"
                                                    value={contact.email}
                                                    onChange={(e) => updateEmergencyContact(index, 'email', e.target.value)}
                                                />
                                            </Col>
                                            <Col md={1}>
                                                <Button variant="outline-danger" size="sm" onClick={() => removeEmergencyContact(index)}>
                                                    ×
                                                </Button>
                                            </Col>
                                        </Row>
                                    ))}
                                    <Button variant="outline-primary" size="sm" onClick={addEmergencyContact} className="mb-3">
                                        Add Emergency Contact
                                    </Button>

                                    <hr />

                                    <Row>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Maximum Distance (miles)</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={form.preferences.maxDistance}
                                                    onChange={(e) => setForm({
                                                        ...form, 
                                                        preferences: {...form.preferences, maxDistance: parseInt(e.target.value)}
                                                    })}
                                                />
                                            </Form.Group>
                                        </Col>
                                        <Col md={6}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Max Hours Per Week</Form.Label>
                                                <Form.Control
                                                    type="number"
                                                    value={form.preferences.maxHoursPerWeek}
                                                    onChange={(e) => setForm({
                                                        ...form, 
                                                        preferences: {...form.preferences, maxHoursPerWeek: parseInt(e.target.value)}
                                                    })}
                                                />
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={6}>
                                            <Form.Check
                                                type="checkbox"
                                                label="Available for assignments"
                                                checked={form.availability.isAvailable}
                                                onChange={(e) => setForm({
                                                    ...form, 
                                                    availability: {...form.availability, isAvailable: e.target.checked}
                                                })}
                                            />
                                        </Col>
                                        <Col md={6}>
                                            <Form.Check
                                                type="checkbox"
                                                label="Available for emergency calls"
                                                checked={form.availability.emergencyAvailability}
                                                onChange={(e) => setForm({
                                                    ...form, 
                                                    availability: {...form.availability, emergencyAvailability: e.target.checked}
                                                })}
                                            />
                                        </Col>
                                    </Row>

                                    <div className="text-center mt-4">
                                        <Button variant="outline-secondary" className="me-2" onClick={() => setEdit(false)}>
                                            <XCircle className="me-2" />Cancel
                                        </Button>
                                        <Button variant="primary" onClick={handleSave} disabled={saving}>
                                            {saving ? 'Saving...' : (
                                                <>
                                                    <CheckLg className="me-2" />Save Changes
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </Form>
                            ) : (
                                <div className="profile-info-display">
                                    <Row>
                                        <Col md={6}>
                                            <div className="profile-info-item">
                                                <p><strong>Name:</strong> {user?.firstName} {user?.lastName}</p>
                                                <p><strong>Email:</strong> {user?.email}</p>
                                                <p><strong>Phone:</strong> {user?.phone || 'Not provided'}</p>
                                            </div>
                                        </Col>
                                        <Col md={6}>
                                            <div className="profile-info-item">
                                                <p><strong>Address:</strong> {user?.location?.address || 'Not provided'}</p>
                                                <p><strong>City:</strong> {user?.location?.city || 'Not provided'}</p>
                                                <p><strong>State:</strong> {user?.location?.state || 'Not provided'}</p>
                                            </div>
                                        </Col>
                                    </Row>

                                    <hr />

                                    <div className="profile-section">
                                        <h6>Skills & Certifications</h6>
                                        {volunteer?.skills && volunteer.skills.length > 0 ? (
                                            <div className="mb-3">
                                                {volunteer.skills.map((skill, index) => (
                                                    <Badge key={index} bg="primary" className="me-2 mb-2">
                                                        {skill.name} ({skill.level})
                                                        {skill.certified && ' ✓'}
                                                    </Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-muted">No skills listed</p>
                                        )}
                                    </div>

                                    <div className="profile-section">
                                        <h6>Specializations</h6>
                                        {volunteer?.specializations && volunteer.specializations.length > 0 ? (
                                            <div className="mb-3">
                                                {volunteer.specializations.map((spec, index) => (
                                                    <Badge key={index} bg="info" className="me-2 mb-2">
                                                        {spec}
                                                    </Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-muted">No specializations listed</p>
                                        )}
                                    </div>

                                    <div className="profile-section">
                                        <h6>Emergency Contacts</h6>
                                        {user?.emergencyContacts && user.emergencyContacts.length > 0 ? (
                                            <ListGroup className="mb-3">
                                                {user.emergencyContacts.map((contact, index) => (
                                                    <ListGroup.Item key={index}>
                                                        <strong>{contact.name}</strong> - {contact.relationship}
                                                        <br />
                                                        <small className="text-muted">
                                                            {contact.phone} • {contact.email}
                                                        </small>
                                                    </ListGroup.Item>
                                                ))}
                                            </ListGroup>
                                        ) : (
                                            <p className="text-muted">No emergency contacts listed</p>
                                        )}
                                    </div>

                                    <div className="profile-section">
                                        <h6>Preferences</h6>
                                        <p><strong>Max Distance:</strong> {volunteer?.preferences?.maxDistance || 50} miles</p>
                                        <p><strong>Max Hours Per Week:</strong> {volunteer?.preferences?.maxHoursPerWeek || 20} hours</p>
                                        <p><strong>Available:</strong> {volunteer?.availability?.isAvailable ? 'Yes' : 'No'}</p>
                                        <p><strong>Emergency Available:</strong> {volunteer?.availability?.emergencyAvailability ? 'Yes' : 'No'}</p>
                                    </div>

                                    <div className="text-center mt-4">
                                        <Button variant="outline-primary" onClick={() => setEdit(true)}>
                                            <PencilSquare className="me-2" />Edit Profile
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={4}>
                    <Card className="disasters-table-card">
                        <Card.Body className="profile-summary-card">
                            <h5 className="text-center mb-4">Profile Summary</h5>
                            <div className="text-center mb-4">
                                <PersonCircle style={{ fontSize: '80px', color: '#3498db' }} />
                            </div>
                            <div className="profile-summary-info">
                                <p><strong>Status:</strong> {volunteer?.status || 'Available'}</p>
                                <p><strong>Rating:</strong> {volunteer?.performance?.rating || 0}/5.0</p>
                                <p><strong>Completed Tasks:</strong> {volunteer?.performance?.completedTasks || 0}</p>
                                <p><strong>Total Hours:</strong> {volunteer?.performance?.totalHours || 0}</p>
                                <p><strong>Last Active:</strong> {volunteer?.lastActive ? new Date(volunteer.lastActive).toLocaleDateString() : 'Never'}</p>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default VolunteerProfile; 