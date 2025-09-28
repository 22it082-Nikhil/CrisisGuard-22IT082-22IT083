import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, InputGroup, FormControl, Form, Button, Modal, ListGroup } from 'react-bootstrap';
import { Eye, Trash } from 'react-bootstrap-icons';

const AdminVolunteers = () => {
	const [volunteers, setVolunteers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [search, setSearch] = useState('');
	const [status, setStatus] = useState('');
	const [skill, setSkill] = useState('');
	const [selected, setSelected] = useState(null);
	const [showModal, setShowModal] = useState(false);

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const fetchVolunteers = async () => {
		try {
			setLoading(true); setError('');
			const token = localStorage.getItem('token');
			const params = new URLSearchParams();
			if (status) params.append('status', status);
			if (skill) params.append('skill', skill);
			if (search) params.append('search', search);
			const url = `${API_BASE_URL}/volunteers${params.toString() ? `?${params.toString()}` : ''}`;
			const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
			const data = await res.json();
			if (data.success) setVolunteers(data.data); else setError(data.message || 'Failed to fetch volunteers');
		} catch (e) { setError('Network error fetching volunteers'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchVolunteers(); }, [status, skill, search]);

	const handleStatusUpdate = async (volunteerId, newStatus) => {
		try {
			const token = localStorage.getItem('token');
			const res = await fetch(`${API_BASE_URL}/volunteers/${volunteerId}/status`, {
				method: 'PATCH',
				headers: { 
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}` 
				},
				body: JSON.stringify({ status: newStatus })
			});
			const data = await res.json();
			if (data.success) {
				fetchVolunteers();
			} else {
				alert(data.message || 'Failed to update status');
			}
		} catch (e) {
			alert('Network error updating status');
		}
	};

	const handleDelete = async (volunteerId) => {
		if (!window.confirm('Are you sure you want to delete this volunteer?')) return;
		
		try {
			const token = localStorage.getItem('token');
			const res = await fetch(`${API_BASE_URL}/volunteers/${volunteerId}`, {
				method: 'DELETE',
				headers: { Authorization: `Bearer ${token}` }
			});
			const data = await res.json();
			if (data.success) {
				fetchVolunteers();
			} else {
				alert(data.message || 'Failed to delete volunteer');
			}
		} catch (e) {
			alert('Network error deleting volunteer');
		}
	};

	const getStatusColor = (status) => {
		switch (status) {
			case 'Available': return 'success';
			case 'Busy': return 'warning';
			case 'Unavailable': return 'secondary';
			case 'On Mission': return 'info';
			default: return 'secondary';
		}
	};

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>Volunteers</h1>
						<p>Manage and monitor all registered volunteers</p>
					</div>
				</Col>
			</Row>

			<Row className="mb-3 g-2">
				<Col md={4}>
					<InputGroup>
						<FormControl placeholder="Search name, email, phone, city..." value={search} onChange={(e)=>setSearch(e.target.value)} />
					</InputGroup>
				</Col>
				<Col md={2}>
					<Form.Select value={status} onChange={(e)=>setStatus(e.target.value)}>
						<option value="">All Status</option>
						<option value="Available">Available</option>
						<option value="Busy">Busy</option>
						<option value="Unavailable">Unavailable</option>
						<option value="On Mission">On Mission</option>
					</Form.Select>
				</Col>
				<Col md={2}>
					<Form.Select value={skill} onChange={(e)=>setSkill(e.target.value)}>
						<option value="">All Skills</option>
						<option value="First Aid">First Aid</option>
						<option value="Search & Rescue">Search & Rescue</option>
						<option value="Communication">Communication</option>
						<option value="Logistics">Logistics</option>
						<option value="Medical Support">Medical Support</option>
						<option value="Food Distribution">Food Distribution</option>
						<option value="Shelter Management">Shelter Management</option>
						<option value="Transportation">Transportation</option>
						<option value="Technical Support">Technical Support</option>
						<option value="Mental Health Support">Mental Health Support</option>
						<option value="Child Care">Child Care</option>
						<option value="Elder Care">Elder Care</option>
						<option value="Animal Rescue">Animal Rescue</option>
						<option value="Construction">Construction</option>
						<option value="Electrical">Electrical</option>
						<option value="Plumbing">Plumbing</option>
						<option value="Cooking">Cooking</option>
						<option value="Translation">Translation</option>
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
								<tr>
									<th>Name</th>
									<th>Email</th>
									<th>Phone</th>
									<th>Status</th>
									<th>Skills</th>
									<th>Performance</th>
									<th>Location</th>
									<th>Actions</th>
								</tr>
							</thead>
							<tbody>
								{volunteers.map(v => (
									<tr key={v._id}>
										<td><strong>{`${v.userId?.firstName || ''} ${v.userId?.lastName || ''}`.trim() || '-'}</strong></td>
										<td>{v.userId?.email || '-'}</td>
										<td>{v.userId?.phone || '-'}</td>
										<td>
											<Badge bg={getStatusColor(v.status)}>{v.status}</Badge>
										</td>
										<td>
											<div className="skills-info">
												{v.skills && v.skills.length > 0 ? (
													v.skills.slice(0, 2).map((skill, idx) => (
														<Badge key={idx} bg="light" text="dark" className="me-1">
															{skill.name} ({skill.level})
														</Badge>
													))
												) : '-'}
												{v.skills && v.skills.length > 2 && (
													<small className="text-muted">+{v.skills.length - 2} more</small>
												)}
											</div>
										</td>
										<td>
											<div className="performance-info">
												<div className="small">
													<strong>Rating:</strong> {v.performance?.rating || 0}/5
												</div>
												<div className="small text-muted">
													{v.performance?.completedTasks || 0}/{v.performance?.totalTasks || 0} tasks
												</div>
											</div>
										</td>
										<td>
											<div className="location-info">
												<strong>{v.userId?.location?.city || '-'}, {v.userId?.location?.state || '-'}</strong>
												<br />
												<small className="text-muted">{v.userId?.location?.address || '-'}</small>
											</div>
										</td>
										<td>
											<div className="action-buttons">
												<Button 
													variant="outline-primary" 
													size="sm" 
													className="me-1" 
													onClick={()=>{ setSelected(v); setShowModal(true); }}
													aria-label="Details"
												>
													<Eye />
												</Button>
												<Button 
													variant="outline-danger" 
													size="sm" 
													onClick={()=>handleDelete(v._id)}
													aria-label="Delete volunteer"
												>
													<Trash />
												</Button>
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
				<Modal.Header closeButton><Modal.Title>Volunteer Details</Modal.Title></Modal.Header>
				<Modal.Body>
					{selected && (
						<>
							<Row>
								<Col md={6}>
									<div className="h5 mb-2">{`${selected.userId?.firstName || ''} ${selected.userId?.lastName || ''}`.trim()}</div>
									<div className="text-muted mb-3">
										Status: <Badge bg={getStatusColor(selected.status)}>{selected.status}</Badge>
									</div>
									<div className="mb-3">Email: {selected.userId?.email || '-'}</div>
									<div className="mb-3">Phone: {selected.userId?.phone || '-'}</div>
									
									<div className="h6">Skills & Specializations</div>
									<ListGroup className="mb-3">
										{selected.skills && selected.skills.length > 0 ? (
											selected.skills.map((skill, idx) => (
												<ListGroup.Item key={idx}>
													<div className="fw-semibold">{skill.name}</div>
													<div className="small text-muted">
														Level: {skill.level} • 
														{skill.certified ? ' Certified' : ' Not Certified'}
														{skill.certificationDate && ` • ${new Date(skill.certificationDate).toLocaleDateString()}`}
													</div>
												</ListGroup.Item>
											))
										) : (
											<div className="text-muted">No skills listed</div>
										)}
									</ListGroup>
									
									{selected.specializations && selected.specializations.length > 0 && (
										<>
											<div className="h6">Specializations</div>
											<div className="mb-3">
												{selected.specializations.map((spec, idx) => (
													<Badge key={idx} bg="info" className="me-1">{spec}</Badge>
												))}
											</div>
										</>
									)}
								</Col>
								<Col md={6}>
									<div className="h6">Performance Metrics</div>
									<ListGroup className="mb-3">
										<ListGroup.Item>
											<strong>Rating:</strong> {selected.performance?.rating || 0}/5
										</ListGroup.Item>
										<ListGroup.Item>
											<strong>Total Tasks:</strong> {selected.performance?.totalTasks || 0}
										</ListGroup.Item>
										<ListGroup.Item>
											<strong>Completed:</strong> {selected.performance?.completedTasks || 0}
										</ListGroup.Item>
										<ListGroup.Item>
											<strong>Total Hours:</strong> {selected.performance?.totalHours || 0}
										</ListGroup.Item>
										<ListGroup.Item>
											<strong>Response Time:</strong> {selected.performance?.averageResponseTime || 0} min
										</ListGroup.Item>
									</ListGroup>
									
									<div className="h6">Location</div>
									<ListGroup className="mb-3">
										<ListGroup.Item><span className="text-muted">Address:</span> {selected.userId?.location?.address || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">City/State:</span> {selected.userId?.location?.city || '-'}, {selected.userId?.location?.state || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">ZIP:</span> {selected.userId?.location?.zipCode || '-'}</ListGroup.Item>
									</ListGroup>
									
									<div className="h6">Emergency Contacts</div>
									<ListGroup className="mb-3">
										{(selected.userId?.emergencyContacts || []).length === 0 && <div className="text-muted">No emergency contacts</div>}
										{(selected.userId?.emergencyContacts || []).map((c, idx) => (
											<ListGroup.Item key={idx}>
												<div className="fw-semibold">{c.name}</div>
												<div className="small text-muted">{c.relationship || '-'} • {c.phone || '-'}</div>
											</ListGroup.Item>
										))}
									</ListGroup>
									
									<div className="small text-muted">
										Last Active: {selected.lastActive ? new Date(selected.lastActive).toLocaleString() : '-'}
									</div>
								</Col>
							</Row>
							
							<Row className="mt-3">
								<Col>
									<div className="h6">Update Status</div>
									<div className="d-flex gap-2">
										{['Available', 'Busy', 'Unavailable', 'On Mission'].map(statusOption => (
											<Button
												key={statusOption}
												variant={selected.status === statusOption ? 'primary' : 'outline-primary'}
												size="sm"
												onClick={() => handleStatusUpdate(selected._id, statusOption)}
											>
												{statusOption}
											</Button>
										))}
									</div>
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

export default AdminVolunteers; 