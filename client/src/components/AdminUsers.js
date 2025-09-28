import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, InputGroup, FormControl, Form, Button, Modal, ListGroup } from 'react-bootstrap';

const AdminUsers = () => {
	const [users, setUsers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [search, setSearch] = useState('');
	const [role, setRole] = useState('');
	const [selected, setSelected] = useState(null);
	const [showModal, setShowModal] = useState(false);

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const fetchUsers = async () => {
		try {
			setLoading(true); setError('');
			const token = localStorage.getItem('token');
			const params = new URLSearchParams();
			if (role) params.append('role', role);
			if (search) params.append('search', search);
			const url = `${API_BASE_URL}/users${params.toString() ? `?${params.toString()}` : ''}`;
			const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
			const data = await res.json();
			if (data.success) setUsers(data.data); else setError(data.message || 'Failed to fetch users');
		} catch (e) { setError('Network error fetching users'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchUsers(); }, [role, search]);

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>Users</h1>
						<p>Public and Volunteer users (admins excluded)</p>
					</div>
				</Col>
			</Row>

			<Row className="mb-3 g-2">
				<Col md={6}>
					<InputGroup>
						<FormControl placeholder="Search name, email, phone, city..." value={search} onChange={(e)=>setSearch(e.target.value)} />
					</InputGroup>
				</Col>
				<Col md={3}>
					<Form.Select value={role} onChange={(e)=>setRole(e.target.value)}>
						<option value="">All Roles</option>
						<option value="public">Public</option>
						<option value="volunteer">Volunteer</option>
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
								<tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Location</th><th>Registered</th><th></th></tr>
							</thead>
							<tbody>
								{users.map(u => (
									<tr key={u._id}>
										<td><strong>{`${u.firstName || ''} ${u.lastName || ''}`.trim() || '-'}</strong></td>
										<td>{u.email}</td>
										<td>{u.phone || '-'}</td>
										<td><Badge bg={u.role === 'volunteer' ? 'info' : 'secondary'}>{u.role}</Badge></td>
										<td><div className="location-info"><strong>{u.location?.city || '-'}, {u.location?.state || '-'}</strong><br /><small className="text-muted">{u.location?.address || '-'}</small></div></td>
										<td className="small">{u.createdAt ? new Date(u.createdAt).toLocaleString() : '-'}</td>
										<td><Button size="sm" variant="outline-primary" onClick={()=>{ setSelected(u); setShowModal(true); }}>Details</Button></td>
									</tr>
								))}
							</tbody>
						</Table>
					)}
				</Card.Body>
			</Card>

			<Modal show={showModal} onHide={()=>setShowModal(false)} size="lg" className="disaster-modal">
				<Modal.Header closeButton><Modal.Title>User Details</Modal.Title></Modal.Header>
				<Modal.Body>
					{selected && (
						<>
							<Row>
								<Col md={6}>
									<div className="h5 mb-2">{`${selected.firstName || ''} ${selected.lastName || ''}`.trim()}</div>
									<div className="text-muted mb-3">Role: <Badge bg={selected.role === 'volunteer' ? 'info' : 'secondary'}>{selected.role}</Badge></div>
									<div className="mb-3">Email: {selected.email}</div>
									<div className="mb-3">Phone: {selected.phone || '-'}</div>
									<div className="h6">Location</div>
									<ListGroup className="mb-3">
										<ListGroup.Item><span className="text-muted">Address:</span> {selected.location?.address || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">City/State:</span> {selected.location?.city || '-'}, {selected.location?.state || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">ZIP:</span> {selected.location?.zipCode || '-'}</ListGroup.Item>
									</ListGroup>
								</Col>
								<Col md={6}>
									<div className="h6">Emergency Contacts</div>
									<ListGroup className="mb-3">
										{(selected.emergencyContacts || []).length === 0 && <div className="text-muted">No emergency contacts</div>}
										{(selected.emergencyContacts || []).map((c, idx) => (
											<ListGroup.Item key={idx}>
												<div className="fw-semibold">{c.name}</div>
												<div className="small text-muted">{c.relationship || '-'} • {c.phone || '-'}</div>
											</ListGroup.Item>
										))}
									</ListGroup>
									<div className="small text-muted">Registered: {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : '-'}</div>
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

export default AdminUsers; 