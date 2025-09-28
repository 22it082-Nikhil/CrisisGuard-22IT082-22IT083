import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Table, Badge, Spinner, Alert, InputGroup, FormControl } from 'react-bootstrap';
import { PencilSquare, Trash } from 'react-bootstrap-icons';

const AdminShelters = () => {
    const [shelters, setShelters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [mode, setMode] = useState('create'); // create | edit
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState('');

    const [form, setForm] = useState({
        name: '', description: '',
        location: { address: '', city: '', state: '', zipCode: '', coordinates: { lat: '', lng: '' } },
        capacity: 0, currentOccupancy: 0,
        status: 'Open', amenities: [],
        contact: { phone: '', email: '' }, isPublic: true
    });

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    const fetchShelters = async () => {
        try {
            setLoading(true); setError('');
            const res = await fetch(`${API_BASE_URL}/shelters?limit=100`);
            const data = await res.json();
            if (data.success) {
                let list = data.data;
                if (search) {
                    const q = search.toLowerCase();
                    list = list.filter(s => (
                        s.name?.toLowerCase().includes(q) || s.location?.city?.toLowerCase().includes(q) || s.location?.state?.toLowerCase().includes(q)
                    ));
                }
                setShelters(list);
            } else setError(data.message || 'Failed to load shelters');
        } catch (e) {
            setError('Network error loading shelters');
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchShelters(); }, [search]);

    const openCreate = () => { setMode('create'); setEditing(null); setForm({
        name: '', description: '',
        location: { address: '', city: '', state: '', zipCode: '', coordinates: { lat: '', lng: '' } },
        capacity: 0, currentOccupancy: 0,
        status: 'Open', amenities: [],
        contact: { phone: '', email: '' }, isPublic: true
    }); setShowModal(true); };

    const openEdit = (s) => { setMode('edit'); setEditing(s); setForm({
        name: s.name || '', description: s.description || '',
        location: {
            address: s.location?.address || '', city: s.location?.city || '', state: s.location?.state || '', zipCode: s.location?.zipCode || '',
            coordinates: { lat: s.location?.coordinates?.lat ?? '', lng: s.location?.coordinates?.lng ?? '' }
        },
        capacity: s.capacity ?? 0, currentOccupancy: s.currentOccupancy ?? 0,
        status: s.status || 'Open', amenities: s.amenities || [],
        contact: { phone: s.contact?.phone || '', email: s.contact?.email || '' }, isPublic: s.isPublic ?? true
    }); setShowModal(true); };

    const handleSave = async () => {
        const token = localStorage.getItem('token');
        const lat = parseFloat(form.location.coordinates.lat); const lng = parseFloat(form.location.coordinates.lng);
        if (Number.isNaN(lat) || Number.isNaN(lng)) { alert('Enter valid latitude/longitude'); return; }
        const payload = { ...form, location: { ...form.location, coordinates: { lat, lng } } };
        const url = mode === 'create' ? `${API_BASE_URL}/shelters` : `${API_BASE_URL}/shelters/${editing._id}`;
        const method = mode === 'create' ? 'POST' : 'PUT';
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
        if (res.ok) { setShowModal(false); fetchShelters(); }
        else { const t = await res.text(); alert(`Failed to save shelter: ${res.status} ${t}`); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this shelter?')) return;
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE_URL}/shelters/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) fetchShelters(); else alert(`Failed to delete: ${res.status}`);
    };

    const statusColor = (s) => ({ Open: 'success', Full: 'warning', Closed: 'secondary' }[s] || 'secondary');

    return (
        <Container fluid>
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>Shelter Management</h1>
                        <p>Create and manage shelters</p>
                    </div>
                </Col>
                <Col xs="auto">
                    <Button variant="primary" className="create-button" onClick={openCreate}>Create Shelter</Button>
                </Col>
            </Row>

            <Row className="mb-3 g-2">
                <Col md={6}>
                    <InputGroup>
                        <FormControl placeholder="Search by name or city/state" value={search} onChange={(e)=>setSearch(e.target.value)} />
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
                                <tr><th>Name</th><th>Location</th><th>Status</th><th>Capacity</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {shelters.map(s => (
                                    <tr key={s._id}>
                                        <td><strong>{s.name}</strong><div className="text-muted small">{s.description?.slice(0,80)}</div></td>
                                        <td><div className="location-info"><strong>{s.location?.city}, {s.location?.state}</strong><br /><small className="text-muted">{s.location?.address}</small></div></td>
                                        <td><Badge bg={statusColor(s.status)}>{s.status}</Badge></td>
                                        <td>{s.currentOccupancy}/{s.capacity}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <Button variant="outline-info" size="sm" className="me-1" onClick={() => openEdit(s)} aria-label="Edit shelter"><PencilSquare /></Button>
                                                <Button variant="outline-danger" size="sm" onClick={() => handleDelete(s._id)} aria-label="Delete shelter"><Trash /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Card.Body>
            </Card>

            <Modal show={showModal} onHide={()=>setShowModal(false)} size="lg" className="disaster-modal">
                <Modal.Header closeButton><Modal.Title>{mode==='create'?'Create':'Update'} Shelter</Modal.Title></Modal.Header>
                <Modal.Body>
                    <Form>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Name *</Form.Label><Form.Control value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} required /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Status *</Form.Label><Form.Select value={form.status} onChange={(e)=>setForm({...form,status:e.target.value})}><option>Open</option><option>Full</option><option>Closed</option></Form.Select></Form.Group></Col>
                        </Row>
                        <Form.Group className="mb-3"><Form.Label>Description</Form.Label><Form.Control as="textarea" rows={2} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} /></Form.Group>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Address *</Form.Label><Form.Control value={form.location.address} onChange={(e)=>setForm({...form,location:{...form.location,address:e.target.value}})} required /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>City *</Form.Label><Form.Control value={form.location.city} onChange={(e)=>setForm({...form,location:{...form.location,city:e.target.value}})} required /></Form.Group></Col>
                        </Row>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>State *</Form.Label><Form.Control value={form.location.state} onChange={(e)=>setForm({...form,location:{...form.location,state:e.target.value}})} required /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>ZIP</Form.Label><Form.Control value={form.location.zipCode} onChange={(e)=>setForm({...form,location:{...form.location,zipCode:e.target.value}})} /></Form.Group></Col>
                        </Row>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Latitude *</Form.Label><Form.Control type="number" step="any" value={form.location.coordinates.lat} onChange={(e)=>setForm({...form,location:{...form.location,coordinates:{...form.location.coordinates,lat:e.target.value}}})} required /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Longitude *</Form.Label><Form.Control type="number" step="any" value={form.location.coordinates.lng} onChange={(e)=>setForm({...form,location:{...form.location,coordinates:{...form.location.coordinates,lng:e.target.value}}})} required /></Form.Group></Col>
                        </Row>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Capacity</Form.Label><Form.Control type="number" min={0} value={form.capacity} onChange={(e)=>setForm({...form,capacity:parseInt(e.target.value)||0})} /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Current Occupancy</Form.Label><Form.Control type="number" min={0} value={form.currentOccupancy} onChange={(e)=>setForm({...form,currentOccupancy:parseInt(e.target.value)||0})} /></Form.Group></Col>
                        </Row>
                        <Row>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Contact Phone</Form.Label><Form.Control value={form.contact.phone} onChange={(e)=>setForm({...form,contact:{...form.contact,phone:e.target.value}})} /></Form.Group></Col>
                            <Col md={6}><Form.Group className="mb-3"><Form.Label>Contact Email</Form.Label><Form.Control type="email" value={form.contact.email} onChange={(e)=>setForm({...form,contact:{...form.contact,email:e.target.value}})} /></Form.Group></Col>
                        </Row>
                        <Form.Group className="mb-3"><Form.Label>Amenities (comma separated)</Form.Label><Form.Control value={form.amenities.join(', ')} onChange={(e)=>setForm({...form,amenities:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} /></Form.Group>
                        <Form.Group className="mb-3"><Form.Check type="checkbox" label="Public" checked={form.isPublic} onChange={(e)=>setForm({...form,isPublic:e.target.checked})} /></Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleSave}>{mode==='create'?'Create':'Update'} Shelter</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default AdminShelters; 