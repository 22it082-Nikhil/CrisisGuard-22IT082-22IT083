import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Table, Badge, Spinner, Alert, InputGroup, FormControl } from 'react-bootstrap';
import { PencilSquare, Trash } from 'react-bootstrap-icons';
import './DisasterManagement.css';

const PublicIncidents = () => {
	const [incidents, setIncidents] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [showModal, setShowModal] = useState(false);
	const [mode, setMode] = useState('create');
	const [editing, setEditing] = useState(null);
	const [preview, setPreview] = useState('');

	const [form, setForm] = useState({
		title: '', description: '', type: 'General',
		address: '', city: '', state: '', zipCode: '', lat: '', lng: '',
		image: null
	});

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const fetchMine = async () => {
		try {
			setLoading(true); setError('');
			const token = localStorage.getItem('token');
			const res = await fetch(`${API_BASE_URL}/incidents/mine`, { headers: { Authorization: `Bearer ${token}` } });
			const data = await res.json();
			if (data.success) setIncidents(data.data); else setError(data.message || 'Failed to load incidents');
		} catch (e) { setError('Network error'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchMine(); // eslint-disable-next-line
	},[]);

	const openCreate = () => { setMode('create'); setEditing(null); setForm({ title:'', description:'', type:'General', address:'', city:'', state:'', zipCode:'', lat:'', lng:'', image:null }); setPreview(''); setShowModal(true); };
	const getImageSrc = (img) => {
		try {
			const arr = img?.data?.data;
			if (!arr || !arr.length) return '';
			const blob = new Blob([new Uint8Array(arr)], { type: img.contentType || 'image/*' });
			return URL.createObjectURL(blob);
		} catch { return ''; }
	};

	const openEdit = (i) => {
		setMode('edit');
		setEditing(i);
		setForm({ title:i.title, description:i.description, type:i.type||'General', address:i.location?.address||'', city:i.location?.city||'', state:i.location?.state||'', zipCode:i.location?.zipCode||'', lat:i.location?.coordinates?.lat??'', lng:i.location?.coordinates?.lng??'', image:null });
		const url = i.image ? getImageSrc(i.image) : '';
		setPreview(url);
		setShowModal(true);
	};

	const handleFile = (file) => {
		setForm({...form, image:file});
		if (file) {
			const reader = new FileReader();
			reader.onload = e => setPreview(e.target.result);
			reader.readAsDataURL(file);
		} else setPreview('');
	};

	const handleSave = async () => {
		try {
			const token = localStorage.getItem('token');
			const fd = new FormData();
			Object.entries(form).forEach(([k,v])=>{ if (v !== null && v !== undefined && k !== 'image') fd.append(k, v); });
			if (form.image) fd.append('image', form.image);
			const url = mode==='create'? `${API_BASE_URL}/incidents` : `${API_BASE_URL}/incidents/${editing._id}`;
			const method = mode==='create' ? 'POST':'PUT';
			const res = await fetch(url, { method, headers: { Authorization: `Bearer ${token}` }, body: fd });
			if (res.ok) { setShowModal(false); fetchMine(); }
			else { const t = await res.text(); alert(`Failed to save incident: ${res.status} ${t}`); }
		} catch (e) { alert('Network error while saving'); }
	};

	const handleDelete = async (id) => {
		if (!window.confirm('Delete this incident?')) return;
		const token = localStorage.getItem('token');
		const res = await fetch(`${API_BASE_URL}/incidents/${id}`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}` }});
		if (res.ok) fetchMine(); else alert(`Failed to delete: ${res.status}`);
	};

	const statusColor = (s) => ({ 'Open':'warning', 'In Review':'info', 'Resolved':'success', 'Closed':'secondary' }[s] || 'secondary');

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>My Incidents</h1>
						<p>Report and manage incidents</p>
					</div>
				</Col>
				<Col xs="auto">
					<Button variant="primary" className="create-button" onClick={openCreate}>Report Incident</Button>
				</Col>
			</Row>

			<Card className="disasters-table-card">
				<Card.Body>
					{loading ? (<div className="loading-container"><Spinner animation="border" /></div>) : error ? (<Alert variant="danger">{error}</Alert>) : (
						<Table responsive hover className="disasters-table">
							<thead><tr><th>Title</th><th>Type</th><th>Status</th><th>Location</th><th>Image</th><th>Actions</th></tr></thead>
							<tbody>
								{incidents.map(i => (
									<tr key={i._id}>
										<td><strong>{i.title}</strong><div className="text-muted small">{i.description?.slice(0,60)}</div></td>
										<td>{i.type}</td>
										<td><Badge bg={statusColor(i.status)}>{i.status}</Badge></td>
										<td><div className="location-info"><strong>{i.location?.city}, {i.location?.state}</strong><br /><small className="text-muted">{i.location?.address}</small></div></td>
										<td>
											{i.image ? (
												<img alt="incident" style={{width:64,height:64,objectFit:'cover',borderRadius:6}} src={getImageSrc(i.image)} />
											) : (
												<span className="text-muted small">No image</span>
											)}
										</td>
										<td>
											<div className="action-buttons">
												<Button variant="outline-info" size="sm" className="me-1" onClick={()=>openEdit(i)} aria-label="Edit incident"><PencilSquare /></Button>
												<Button variant="outline-danger" size="sm" onClick={()=>handleDelete(i._id)} aria-label="Delete incident"><Trash /></Button>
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
				<Modal.Header closeButton><Modal.Title>{mode==='create'?'Report':'Update'} Incident</Modal.Title></Modal.Header>
				<Modal.Body>
					<Form>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Title *</Form.Label><Form.Control value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Type</Form.Label><Form.Control value={form.type} onChange={(e)=>setForm({...form,type:e.target.value})} /></Form.Group></Col>
						</Row>
						<Form.Group className="mb-3"><Form.Label>Description *</Form.Label><Form.Control as="textarea" rows={3} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} required /></Form.Group>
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
						<Row>
							<Col md={12}><Form.Group className="mb-3"><Form.Label>Image</Form.Label><Form.Control type="file" accept="image/*" onChange={(e)=>handleFile(e.target.files?.[0]||null)} /></Form.Group></Col>
							{preview && (
								<Col md={12} className="mb-3"><img alt="preview" src={preview} style={{maxWidth:'100%',borderRadius:8}} /></Col>
							)}
						</Row>
					</Form>
				</Modal.Body>
				<Modal.Footer>
					<Button variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Button>
					<Button variant="primary" onClick={handleSave}>{mode==='create'?'Report':'Update'} Incident</Button>
				</Modal.Footer>
			</Modal>
		</Container>
	);
};

export default PublicIncidents; 