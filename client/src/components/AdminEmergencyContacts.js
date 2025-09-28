import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Table, Badge, Spinner, Alert, InputGroup, FormControl } from 'react-bootstrap';
import { PencilSquare, Trash } from 'react-bootstrap-icons';

const AdminEmergencyContacts = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [mode, setMode] = useState('create'); // create | edit
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState('');

    const [form, setForm] = useState({ name: '', contactNumber: '', category: 'Other', city: '', state: '' });

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    const fetchContacts = async () => {
        try {
            setLoading(true); setError('');
            const res = await fetch(`${API_BASE_URL}/emergency-contacts?limit=100`);
            const data = await res.json();
            if (data.success) {
                let list = data.data;
                if (search) {
                    const q = search.toLowerCase();
                    list = list.filter(c => 
                        c.name?.toLowerCase().includes(q) || 
                        c.city?.toLowerCase().includes(q) || 
                        c.state?.toLowerCase().includes(q)
                    );
                }
                setContacts(list);
            } else setError(data.message || 'Failed to load contacts');
        } catch (e) {
            setError('Network error loading contacts');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchContacts(); }, [search]);

    const openCreate = () => {
        setMode('create');
        setEditing(null);
        setForm({ name: '', contactNumber: '', category: 'Other', city: '', state: '' });
        setShowModal(true);
    };

    const openEdit = (contact) => {
        setMode('edit');
        setEditing(contact);
        setForm({
            name: contact.name || '',
            contactNumber: contact.contactNumber || '',
            category: contact.category || 'Other',
            city: contact.city || '',
            state: contact.state || ''
        });
        setShowModal(true);
    };

    const handleSave = async () => {
        const token = localStorage.getItem('token');
        const url = mode === 'create' ? `${API_BASE_URL}/emergency-contacts` : `${API_BASE_URL}/emergency-contacts/${editing._id}`;
        const method = mode === 'create' ? 'POST' : 'PUT';
        const res = await fetch(url, { 
            method, 
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, 
            body: JSON.stringify(form) 
        });
        if (res.ok) { 
            setShowModal(false); 
            fetchContacts(); 
        } else { 
            const t = await res.text(); 
            alert(`Failed to save contact: ${res.status} ${t}`); 
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this contact?')) return;
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE_URL}/emergency-contacts/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) fetchContacts(); else alert(`Failed to delete: ${res.status}`);
    };

    const categoryColor = (c) => ({
        'Police': 'primary',
        'Hospital': 'success',
        'Fire Dept': 'danger',
        'Government': 'info',
        'Other': 'secondary'
    }[c] || 'secondary');

    return (
        <Container fluid>
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>Emergency Contacts</h1>
                        <p>Create and manage emergency contacts</p>
                    </div>
                </Col>
                <Col xs="auto">
                    <Button variant="primary" className="create-button" onClick={openCreate}>Create Contact</Button>
                </Col>
            </Row>

            <Row className="mb-3 g-2">
                <Col md={6}>
                    <InputGroup>
                        <FormControl placeholder="Search by name or city/state" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </InputGroup>
                </Col>
            </Row>

            <Card className="disasters-table-card">
                <Card.Body>
                    {loading ? (
                        <div className="loading-container"><Spinner animation="border" /></div>
                    ) : error ? (<Alert variant="danger">{error}</Alert>) : (
                        <Table responsive hover className="disasters-table">
                            <thead>
                                <tr><th>Name</th><th>Contact Number</th><th>Category</th><th>Location</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {contacts.map(c => (
                                    <tr key={c._id}>
                                        <td><strong>{c.name}</strong></td>
                                        <td>{c.contactNumber}</td>
                                        <td><Badge bg={categoryColor(c.category)}>{c.category}</Badge></td>
                                        <td>{c.city}, {c.state}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <Button variant="outline-info" size="sm" className="me-1" onClick={() => openEdit(c)} aria-label="Edit contact"><PencilSquare /></Button>
                                                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(c._id)} aria-label="Delete contact"><Trash /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>

            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" className="disaster-modal">
                <Modal.Header closeButton><Modal.Title>{mode === 'create' ? 'Create' : 'Update'} Contact</Modal.Title></Modal.Header>
                <Modal.Body>
                    <Form>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Name *</Form.Label><Form.Control value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Contact Number *</Form.Label><Form.Control value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} required /></Form.Group></Col>
                        </Row>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Category *</Form.Label><Form.Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Police</option><option>Hospital</option><option>Fire Dept</option><option>Government</option><option>Other</option></Form.Select></Form.Group></Col>
                        </Row>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>City</Form.Label><Form.Control value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>State</Form.Label><Form.Control value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></Form.Group></Col>
                        </Row>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>{mode === 'create' ? 'Create' : 'Update'} Contact</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default AdminEmergencyContacts;
