import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Table, Badge, Spinner, Alert, InputGroup, FormControl } from 'react-bootstrap';
import './DisasterManagement.css';

const PublicSOS = () => {
	const [list, setList] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [show, setShow] = useState(false);
	const [mode, setMode] = useState('create');
	const [editing, setEditing] = useState(null);

	const [form, setForm] = useState({
		title:'', description:'', priority:'High', address:'', city:'', state:'', zipCode:'', lat:'', lng:'', phone:'', email:''
	});

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const fetchMine = async () => {
		try {
			setLoading(true); setError('');
			const token = localStorage.getItem('token');
			const res = await fetch(`${API_BASE_URL}/sos/mine`, { headers: { Authorization:`Bearer ${token}` } });
			const data = await res.json();
			if (data.success) setList(data.data); else setError(data.message || 'Failed to load SOS');
		} catch (e) { setError('Network error'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchMine(); },[]);

	const openCreate = () => { setMode('create'); setEditing(null); setForm({ title:'', description:'', priority:'High', address:'', city:'', state:'', zipCode:'', lat:'', lng:'', phone:'', email:'' }); setShow(true); };
	const openEdit = (s) => { setMode('edit'); setEditing(s); setForm({ title:s.title, description:s.description, priority:s.priority, address:s.location?.address||'', city:s.location?.city||'', state:s.location?.state||'', zipCode:s.location?.zipCode||'', lat:s.location?.coordinates?.lat??'', lng:s.location?.coordinates?.lng??'', phone:s.contact?.phone||'', email:s.contact?.email||'' }); setShow(true); };

	const handleSave = async () => {
		try {
			const token = localStorage.getItem('token');
			const payload = { ...form };
			const url = mode==='create' ? `${API_BASE_URL}/sos` : `${API_BASE_URL}/sos/${editing._id}`;
			const method = mode==='create' ? 'POST' : 'PUT';
			const res = await fetch(url, { method, headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` }, body: JSON.stringify(payload) });
			if (res.ok) { setShow(false); fetchMine(); }
			else { const t = await res.text(); alert(`Failed to save SOS: ${res.status} ${t}`); }
		} catch (e) { alert('Network error'); }
	};

	const statusColor = (s) => ({ 'Open':'warning','In Progress':'info','Resolved':'success','Closed':'secondary' }[s]||'secondary');

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>My SOS Alerts</h1>
						<p>Post and track your emergency alerts</p>
					</div>
				</Col>
				<Col xs="auto"><Button variant="primary" className="create-button" onClick={openCreate}>Post SOS</Button></Col>
			</Row>

			<Card className="disasters-table-card">
				<Card.Body>
					{loading ? (<div className="loading-container"><Spinner animation="border" /></div>) : error ? (<Alert variant="danger">{error}</Alert>) : (
						<Table responsive hover className="disasters-table">
							<thead><tr><th>Title</th><th>Priority</th><th>Status</th><th>Location</th><th>Contact</th><th>Created</th><th>Actions</th></tr></thead>
							<tbody>
								{list.map(s => (
									<tr key={s._id}>
										<td><strong>{s.title}</strong><div className="text-muted small">{s.description?.slice(0,80)}</div></td>
										<td><Badge bg={{Low:'success',Medium:'info',High:'warning',Critical:'danger'}[s.priority]||'secondary'}>{s.priority}</Badge></td>
										<td><Badge bg={statusColor(s.status)}>{s.status}</Badge></td>
										<td><div className="location-info"><strong>{s.location?.city}, {s.location?.state}</strong><br /><small className="text-muted">{s.location?.address}</small></div></td>
										<td className="small">{s.contact?.phone || '-'}<br />{s.contact?.email || '-'}</td>
										<td className="small">{s.createdAt ? new Date(s.createdAt).toLocaleString() : '-'}</td>
										<td><Button variant="outline-info" size="sm" onClick={()=>openEdit(s)}>Update</Button></td>
									</tr>
								))}
							</tbody>
						</Table>
					)}
				</Card.Body>
			</Card>

			<Modal show={show} onHide={()=>setShow(false)} size="lg" className="disaster-modal">
				<Modal.Header closeButton><Modal.Title>{mode==='create'?'Post SOS':'Update SOS'}</Modal.Title></Modal.Header>
				<Modal.Body>
					<Form>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Title *</Form.Label><Form.Control value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Priority</Form.Label><Form.Select value={form.priority} onChange={(e)=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></Form.Select></Form.Group></Col>
						</Row>
						<Form.Group className="mb-3"><Form.Label>Description *</Form.Label><Form.Control as="textarea" rows={3} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} required /></Form.Group>
						<div className="h6 mb-2">Location</div>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Address</Form.Label><Form.Control value={form.address} onChange={(e)=>setForm({...form,address:e.target.value})} /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>City</Form.Label><Form.Control value={form.city} onChange={(e)=>setForm({...form,city:e.target.value})} /></Form.Group></Col>
						</Row>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>State</Form.Label><Form.Control value={form.state} onChange={(e)=>setForm({...form,state:e.target.value})} /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>ZIP</Form.Label><Form.Control value={form.zipCode} onChange={(e)=>setForm({...form,zipCode:e.target.value})} /></Form.Group></Col>
						</Row>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Latitude</Form.Label><Form.Control type="number" step="any" value={form.lat} onChange={(e)=>setForm({...form,lat:e.target.value})} /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Longitude</Form.Label><Form.Control type="number" step="any" value={form.lng} onChange={(e)=>setForm({...form,lng:e.target.value})} /></Form.Group></Col>
						</Row>
						<div className="h6 mb-2">Contact</div>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Phone</Form.Label><Form.Control value={form.phone} onChange={(e)=>setForm({...form,phone:e.target.value})} /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control type="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} /></Form.Group></Col>
						</Row>
					</Form>
				</Modal.Body>
				<Modal.Footer>
					<Button variant="secondary" onClick={()=>setShow(false)}>Cancel</Button>
					<Button variant="primary" onClick={handleSave}>{mode==='create'?'Post SOS':'Update SOS'}</Button>
				</Modal.Footer>
			</Modal>
		</Container>
	);
};

export default PublicSOS; 