import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, InputGroup, FormControl, Form, Button, Modal, ListGroup } from 'react-bootstrap';
import { Eye, Trash } from 'react-bootstrap-icons';

const AdminSOS = () => {
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [search, setSearch] = useState('');
	const [filterStatus, setFilterStatus] = useState('');
	const [filterPriority, setFilterPriority] = useState('');
	const [selected, setSelected] = useState(null);
	const [showModal, setShowModal] = useState(false);

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const fetchSOS = async () => {
		try {
			setLoading(true); setError('');
			let url = `${API_BASE_URL}/sos?limit=100`;
			if (filterStatus) url += `&status=${encodeURIComponent(filterStatus)}`;
			if (filterPriority) url += `&priority=${encodeURIComponent(filterPriority)}`;
			const res = await fetch(url);
			const data = await res.json();
			if (data.success) {
				let list = data.data || [];
				if (search) {
					const q = search.toLowerCase();
					list = list.filter(i => (
						(i.title||'').toLowerCase().includes(q) ||
						(i.description||'').toLowerCase().includes(q) ||
						(i.location?.city||'').toLowerCase().includes(q)
					));
				}
				setItems(list);
			} else setError(data.message || 'Failed to fetch SOS');
		} catch (e) { setError('Network error fetching SOS'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchSOS(); }, [filterStatus, filterPriority, search]);

	const statusColor = (s) => ({ 'Open':'warning','In Progress':'info','Resolved':'success','Closed':'secondary' }[s] || 'secondary');
	const priorityColor = (p) => ({ 'Low':'success','Medium':'info','High':'warning','Critical':'danger' }[p] || 'secondary');

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>SOS Alerts</h1>
						<p>Monitor and manage SOS alerts from the community</p>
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
						<option>In Progress</option>
						<option>Resolved</option>
						<option>Closed</option>
					</Form.Select>
				</Col>
				<Col md={3}>
					<Form.Select value={filterPriority} onChange={(e)=>setFilterPriority(e.target.value)}>
						<option value="">All Priority</option>
						<option>Low</option>
						<option>Medium</option>
						<option>High</option>
						<option>Critical</option>
					</Form.Select>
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
								<tr><th>Title</th><th>Priority</th><th>Status</th><th>Location</th><th>Contact</th><th>Created</th><th></th></tr>
							</thead>
							<tbody>
								{items.map(i => (
									<tr key={i._id}>
										<td><strong>{i.title}</strong><div className="text-muted small">{i.description?.slice(0,80)}</div></td>
										<td><Badge bg={priorityColor(i.priority)}>{i.priority}</Badge></td>
										<td><Badge bg={statusColor(i.status)}>{i.status}</Badge></td>
										<td><div className="location-info"><strong>{i.location?.city}, {i.location?.state}</strong><br /><small className="text-muted">{i.location?.address}</small></div></td>
										<td className="small">{i.contact?.phone || '-'}<br />{i.contact?.email || '-'}</td>
										<td className="small">{i.createdAt ? new Date(i.createdAt).toLocaleString() : '-'}</td>
										<td>
											<div className="action-buttons">
												<Button variant="outline-primary" size="sm" className="me-1" onClick={()=>{ setSelected(i); setShowModal(true); }} aria-label="Details"><Eye /></Button>
												<Button variant="outline-danger" size="sm" onClick={async ()=>{
													if (!window.confirm('Delete this SOS?')) return;
													const token = localStorage.getItem('token');
													const res = await fetch(`${API_BASE_URL}/sos/${i._id}`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}` }});
													if (res.ok) fetchSOS(); else alert(`Failed to delete: ${res.status}`);
												}} aria-label="Delete"><Trash /></Button>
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
				<Modal.Header closeButton><Modal.Title>SOS Details</Modal.Title></Modal.Header>
				<Modal.Body>
					{selected && (
						<>
							<Row>
								<Col md={8}>
									<div className="h5 mb-2">{selected.title}</div>
									<div className="text-muted mb-3">Priority: <Badge bg={priorityColor(selected.priority)}>{selected.priority}</Badge> • Status: <Badge bg={statusColor(selected.status)}>{selected.status}</Badge></div>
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
									<div className="h6">Contact</div>
									<ListGroup className="mb-3">
										<ListGroup.Item><span className="text-muted">Phone:</span> {selected.contact?.phone || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">Email:</span> {selected.contact?.email || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">Created:</span> {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : '-'}</ListGroup.Item>
									</ListGroup>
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

export default AdminSOS; 