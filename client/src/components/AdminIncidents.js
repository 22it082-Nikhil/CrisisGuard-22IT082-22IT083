import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, InputGroup, FormControl, Form, Button, Modal, ListGroup } from 'react-bootstrap';
import { Eye, Trash } from 'react-bootstrap-icons';

const AdminIncidents = () => {
	const [incidents, setIncidents] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [search, setSearch] = useState('');
	const [filterStatus, setFilterStatus] = useState('');
	const [filterType, setFilterType] = useState('');
	const [selected, setSelected] = useState(null);
	const [showModal, setShowModal] = useState(false);

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const fetchIncidents = async () => {
		try {
			setLoading(true); setError('');
			let url = `${API_BASE_URL}/incidents?limit=100`;
			if (filterStatus) url += `&status=${encodeURIComponent(filterStatus)}`;
			if (filterType) url += `&type=${encodeURIComponent(filterType)}`; // backend ignores type for now, kept for UI parity
			const res = await fetch(url);
			const data = await res.json();
			if (data.success) {
				let list = data.data || [];
				if (search) {
					const q = search.toLowerCase();
					list = list.filter(i => (
						i.title?.toLowerCase().includes(q) ||
						i.description?.toLowerCase().includes(q) ||
						i.location?.city?.toLowerCase().includes(q)
					));
				}
				setIncidents(list);
			} else setError(data.message || 'Failed to fetch incidents');
		} catch (e) { setError('Network error fetching incidents'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchIncidents(); }, [filterStatus, filterType, search]);

	const statusColor = (s) => ({ 'Open':'warning', 'In Review':'info', 'Resolved':'success', 'Closed':'secondary' }[s] || 'secondary');

	const getImageSrc = (img) => {
		try {
			const arr = img?.data?.data;
			if (!arr || !arr.length) return '';
			const blob = new Blob([new Uint8Array(arr)], { type: img.contentType || 'image/*' });
			return URL.createObjectURL(blob);
		} catch { return ''; }
	};

	const openDetails = (i) => { setSelected(i); setShowModal(true); };

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>Incidents</h1>
						<p>Review incidents reported by users</p>
					</div>
				</Col>
			</Row>

			<Row className="mb-3 g-2">
				<Col md={6}>
					<InputGroup>
						<FormControl placeholder="Search title, description, city..." value={search} onChange={(e)=>setSearch(e.target.value)} />
					</InputGroup>
				</Col>
				<Col md={3}>
					<Form.Select value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)}>
						<option value="">All Status</option>
						<option>Open</option>
						<option>In Review</option>
						<option>Resolved</option>
						<option>Closed</option>
					</Form.Select>
				</Col>
				<Col md={3}>
					<FormControl placeholder="Type filter (optional)" value={filterType} onChange={(e)=>setFilterType(e.target.value)} />
				</Col>
			</Row>

			<Card className="disasters-table-card">
				<Card.Body>
					{loading ? (
						<div className="loading-container"><Spinner animation="border" /></div>
					) : error ? (
						<Alert variant="danger">{error}</Alert>
					) : (
						<Table responsive hover className="disasters-table">
							<thead>
								<tr><th>Title</th><th>Type</th><th>Status</th><th>Location</th><th>Image</th><th>Reported By</th><th>Reported At</th><th></th></tr>
							</thead>
							<tbody>
								{incidents.map(i => (
									<tr key={i._id}>
										<td><strong>{i.title}</strong><div className="text-muted small">{i.description?.slice(0,80)}</div></td>
										<td>{i.type || 'General'}</td>
										<td><Badge bg={statusColor(i.status)}>{i.status}</Badge></td>
										<td><div className="location-info"><strong>{i.location?.city}, {i.location?.state}</strong><br /><small className="text-muted">{i.location?.address}</small></div></td>
										<td>{i.image ? (<img alt="incident" style={{width:64,height:64,objectFit:'cover',borderRadius:6}} src={getImageSrc(i.image)} />) : (<span className="text-muted small">No image</span>)}</td>
										<td className="small">{i.createdBy ? `${i.createdBy.firstName || ''} ${i.createdBy.lastName || ''}`.trim() : '-'}</td>
										<td className="small">{i.createdAt ? new Date(i.createdAt).toLocaleString() : '-'}</td>
										<td>
	<div className="action-buttons">
		<Button variant="outline-primary" size="sm" className="me-1" onClick={()=>openDetails(i)} aria-label="Details"><Eye /></Button>
		<Button variant="outline-danger" size="sm" onClick={async ()=>{
			if(!window.confirm('Delete this incident?')) return;
			const token = localStorage.getItem('token');
			const res = await fetch(`${API_BASE_URL}/incidents/${i._id}`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}` }});
			if (res.ok) fetchIncidents(); else alert(`Failed to delete: ${res.status}`);
		}} aria-label="Delete incident"><Trash /></Button>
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
				<Modal.Header closeButton><Modal.Title>Incident Details</Modal.Title></Modal.Header>
				<Modal.Body>
					{selected && (
						<>
							<Row>
								<Col md={8}>
									<div className="h5 mb-2">{selected.title}</div>
									<div className="text-muted mb-3">Type: {selected.type || 'General'} • Status: <Badge bg={statusColor(selected.status)}>{selected.status}</Badge></div>
									<div className="mb-3">{selected.description}</div>
									<div className="h6">Location</div>
									<ListGroup className="mb-3">
										<ListGroup.Item><span className="text-muted">Address:</span> {selected.location?.address || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">City/State:</span> {selected.location?.city || '-'}, {selected.location?.state || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">ZIP:</span> {selected.location?.zipCode || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">Coordinates:</span> {selected.location?.coordinates?.lat ?? '-'}, {selected.location?.coordinates?.lng ?? '-'}</ListGroup.Item>
									</ListGroup>
								</Col>
								<Col md={4}>
									{selected.image ? (
										<img alt="incident" style={{width:'100%',borderRadius:8,objectFit:'cover'}} src={getImageSrc(selected.image)} />
									) : (
										<div className="text-muted">No image</div>
									)}
									<div className="mt-3 small text-muted">Reported: {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : '-'}</div>
								</Col>
							</Row>
						</>
					)}
				</Modal.Body>
				<Modal.Footer><Button variant="secondary" onClick={()=>setShowModal(false)}>Close</Button></Modal.Footer>
			</Modal>
		</Container>
	);
};

export default AdminIncidents; 