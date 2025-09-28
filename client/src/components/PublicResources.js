import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Table, Badge, Spinner, Alert, InputGroup, FormControl } from 'react-bootstrap';
import { PencilSquare, Trash } from 'react-bootstrap-icons';
import './DisasterManagement.css';

const PublicResources = () => {
	const [resources, setResources] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [showModal, setShowModal] = useState(false);
	const [mode, setMode] = useState('create');
	const [editing, setEditing] = useState(null);
	const [preview, setPreview] = useState('');

	const [form, setForm] = useState({
		title:'', description:'', category:'General', unit:'', condition:'Good', available:true,
		address:'', city:'', state:'', zipCode:'', lat:'', lng:'', phone:'', email:'', image:null
	});

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const fetchMine = async () => {
		try {
			setLoading(true); setError('');
			const token = localStorage.getItem('token');
			const res = await fetch(`${API_BASE_URL}/resources/mine`, { headers: { Authorization: `Bearer ${token}` } });
			const data = await res.json();
			if (data.success) setResources(data.data); else setError(data.message || 'Failed to load resources');
		} catch (e) { setError('Network error'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchMine(); // eslint-disable-next-line
	},[]);

	const getImageSrc = (img) => {
		try {
			const arr = img?.data?.data;
			if (!arr || !arr.length) return '';
			const blob = new Blob([new Uint8Array(arr)], { type: img.contentType || 'image/*' });
			return URL.createObjectURL(blob);
		} catch { return ''; }
	};

	const openCreate = () => { setMode('create'); setEditing(null); setForm({ title:'', description:'', category:'General', unit:'', condition:'Good', available:true, address:'', city:'', state:'', zipCode:'', lat:'', lng:'', phone:'', email:'', image:null }); setPreview(''); setShowModal(true); };
	const openEdit = (r) => { setMode('edit'); setEditing(r); setForm({ title:r.title, description:r.description, category:r.category||'General', unit:r.unit||'', condition:r.condition||'Good', available:!!r.available, address:r.location?.address||'', city:r.location?.city||'', state:r.location?.state||'', zipCode:r.location?.zipCode||'', lat:r.location?.coordinates?.lat??'', lng:r.location?.coordinates?.lng??'', phone:r.contact?.phone||'', email:r.contact?.email||'', image:null }); setPreview(r.image ? getImageSrc(r.image) : ''); setShowModal(true); };

	const handleFile = (file) => { setForm({...form, image:file}); if (file) { const reader = new FileReader(); reader.onload = e=>setPreview(e.target.result); reader.readAsDataURL(file);} else setPreview(''); };

	const handleSave = async () => {
		try {
			const token = localStorage.getItem('token');
			const fd = new FormData();
			Object.entries(form).forEach(([k,v])=>{ if (v !== null && v !== undefined && k !== 'image') fd.append(k, v); });
			if (form.image) fd.append('image', form.image);
			const url = mode==='create'? `${API_BASE_URL}/resources` : `${API_BASE_URL}/resources/${editing._id}`;
			const method = mode==='create' ? 'POST':'PUT';
			const res = await fetch(url, { method, headers: { Authorization: `Bearer ${token}` }, body: fd });
			if (res.ok) { setShowModal(false); fetchMine(); }
			else { const t = await res.text(); alert(`Failed to save resource: ${res.status} ${t}`); }
		} catch (e) { alert('Network error while saving'); }
	};

	const handleDelete = async (id) => {
		if (!window.confirm('Delete this resource?')) return;
		const token = localStorage.getItem('token');
		const res = await fetch(`${API_BASE_URL}/resources/${id}`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}` }});
		if (res.ok) fetchMine(); else alert(`Failed to delete: ${res.status}`);
	};

	const conditionColor = (c) => ({ 'New':'success','Good':'primary','Used':'warning','Damaged':'secondary' }[c] || 'secondary');

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>My Resources</h1>
						<p>Post and manage your available resources</p>
					</div>
				</Col>
				<Col xs="auto">
					<Button variant="primary" className="create-button" onClick={openCreate}>Post Resource</Button>
				</Col>
			</Row>

			<Card className="disasters-table-card">
				<Card.Body>
					{loading ? (<div className="loading-container"><Spinner animation="border" /></div>) : error ? (<Alert variant="danger">{error}</Alert>) : (
						<Table responsive hover className="disasters-table">
							<thead><tr><th>Title</th><th>Category</th><th>Condition</th><th>Unit</th><th>Location</th><th>Image</th><th>Actions</th></tr></thead>
							<tbody>
								{resources.map(r => (
									<tr key={r._id}>
										<td><strong>{r.title}</strong><div className="text-muted small">{r.description?.slice(0,60)}</div></td>
										<td>{r.category}</td>
										<td><Badge bg={conditionColor(r.condition)}>{r.condition}</Badge></td>
										<td>{r.unit || '-'}</td>
										<td><div className="location-info"><strong>{r.location?.city}, {r.location?.state}</strong><br /><small className="text-muted">{r.location?.address}</small></div></td>
										<td>{r.image ? (<img alt="resource" style={{width:64,height:64,objectFit:'cover',borderRadius:6}} src={getImageSrc(r.image)} />) : (<span className="text-muted small">No image</span>)}</td>
										<td>
											<div className="action-buttons">
												<Button variant="outline-info" size="sm" className="me-1" onClick={()=>openEdit(r)} aria-label="Edit resource"><PencilSquare /></Button>
												<Button variant="outline-danger" size="sm" onClick={()=>handleDelete(r._id)} aria-label="Delete resource"><Trash /></Button>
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
				<Modal.Header closeButton><Modal.Title>{mode==='create'?'Post':'Update'} Resource</Modal.Title></Modal.Header>
				<Modal.Body>
					<Form>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Title *</Form.Label><Form.Control value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Category</Form.Label><Form.Control value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} /></Form.Group></Col>
						</Row>
						<Form.Group className="mb-3"><Form.Label>Description *</Form.Label><Form.Control as="textarea" rows={3} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} required /></Form.Group>
						<Row>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Unit</Form.Label><Form.Control value={form.unit} onChange={(e)=>setForm({...form,unit:e.target.value})} /></Form.Group></Col>
							<Col md={6}><Form.Group className="mb-3"><Form.Label>Condition</Form.Label><Form.Select value={form.condition} onChange={(e)=>setForm({...form,condition:e.target.value})}><option>New</option><option>Good</option><option>Used</option><option>Damaged</option></Form.Select></Form.Group></Col>
						</Row>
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
						<Row>
							<Col md={12}><Form.Group className="mb-3"><Form.Label>Image</Form.Label><Form.Control type="file" accept="image/*" onChange={(e)=>handleFile(e.target.files?.[0]||null)} /></Form.Group></Col>
							{preview && (<Col md={12} className="mb-3"><img alt="preview" src={preview} style={{maxWidth:'100%',borderRadius:8}} /></Col>)}
						</Row>
					</Form>
				</Modal.Body>
				<Modal.Footer>
					<Button variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Button>
					<Button variant="primary" onClick={handleSave}>{mode==='create'?'Post':'Update'} Resource</Button>
				</Modal.Footer>
			</Modal>
		</Container>
	);
};

export default PublicResources; 