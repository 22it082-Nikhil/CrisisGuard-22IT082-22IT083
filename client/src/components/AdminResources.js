import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, InputGroup, FormControl, Form, Button, Modal, ListGroup } from 'react-bootstrap';
import { Eye, Trash } from 'react-bootstrap-icons';

const AdminResources = () => {
	const [resources, setResources] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [search, setSearch] = useState('');
	const [filterCategory, setFilterCategory] = useState('');
	const [filterAvailable, setFilterAvailable] = useState('');
	const [selected, setSelected] = useState(null);
	const [showModal, setShowModal] = useState(false);
	const [userProfiles, setUserProfiles] = useState({});

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const getImageSrc = (img) => {
		try {
			const arr = img?.data?.data;
			if (!arr || !arr.length) return '';
			const blob = new Blob([new Uint8Array(arr)], { type: img.contentType || 'image/*' });
			return URL.createObjectURL(blob);
		} catch { return ''; }
	};

	const fetchUserProfile = async (userId) => {
		try {
			// Skip if we already have this user's profile or if userId is not provided
			if (!userId || userProfiles[userId]) return;

			const token = localStorage.getItem('token');
			const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
				headers: { 
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`
				}
			});

			if (response.ok) {
				const result = await response.json();
				// Make sure we have actual user data before updating state
				if (result && (result.data || result.user || result.name || result.email)) {
					const userData = result.data || result.user || result;
					setUserProfiles(prev => ({
						...prev,
						[userId]: {
							name: userData.name || `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'User',
							email: userData.email || '',
							...userData
						}
					}));
				}
			}
		} catch (error) {
			console.error('Error fetching user profile:', error);
		}
	};

	const fetchResources = async () => {
		try {
			setLoading(true);
			setError('');

			const token = localStorage.getItem('token');
			let url = `${API_BASE_URL}/resources?limit=100`;
			if (filterCategory) url += `&category=${encodeURIComponent(filterCategory)}`;
			if (filterAvailable) url += `&available=${encodeURIComponent(filterAvailable)}`;

			const response = await fetch(url, {
				headers: { 
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`
				}
			});

			if (!response.ok) {
				throw new Error('Failed to fetch resources');
			}

			const data = await response.json();

			if (data.success) {
				let list = data.data || [];

				// Filter by search if needed
				if (search) {
					const q = search.toLowerCase();
					list = list.filter(r => (
						(r.title||'').toLowerCase().includes(q) ||
						(r.description||'').toLowerCase().includes(q) ||
						(r.category||'').toLowerCase().includes(q) ||
						(r.location?.city||'').toLowerCase().includes(q)
					));
				}

				setResources(list);

				// Fetch user profiles for all unique user IDs
				const userIds = [...new Set(list
					.filter(r => r.createdBy?._id)
					.map(r => r.createdBy._id)
				)];

				// Fetch profiles for all unique user IDs
				userIds.forEach(userId => fetchUserProfile(userId));
			} else {
				setError(data.message || 'Failed to fetch resources');
			}
		} catch (error) {
			console.error('Error fetching resources:', error);
			setError('Failed to load resources. Please try again.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(()=>{ fetchResources(); }, [filterCategory, filterAvailable, search]);

	const openDetails = (r) => { setSelected(r); setShowModal(true); };

	return (
		<Container fluid>
			<Row className="mb-4">
				<Col>
					<div className="page-header">
						<h1>Resources</h1>
						<p>Review all resources posted by users</p>
					</div>
				</Col>
			</Row>

			<Row className="mb-3 g-2">
				<Col md={6}>
					<InputGroup>
						<FormControl placeholder="Search title, description, category, city..." value={search} onChange={(e)=>setSearch(e.target.value)} />
					</InputGroup>
				</Col>
				<Col md={3}>
					<Form.Select value={filterCategory} onChange={(e)=>setFilterCategory(e.target.value)}>
						<option value="">All Categories</option>
						<option>Food</option>
						<option>Water</option>
						<option>Medicine</option>
						<option>Clothing</option>
						<option>Shelter</option>
						<option>Other</option>
					</Form.Select>
				</Col>
				<Col md={3}>
					<Form.Select value={filterAvailable} onChange={(e)=>setFilterAvailable(e.target.value)}>
						<option value="">All Availability</option>
						<option value="true">Available</option>
						<option value="false">Unavailable</option>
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
								<tr><th>Title</th><th>Category</th><th>Condition</th><th>Unit</th><th>Location</th><th>Image</th><th>Posted At</th><th></th></tr>
							</thead>
							<tbody>
								{resources.map(r => (
									<tr key={r._id}>
										<td><strong>{r.title}</strong><div className="text-muted small">{r.description?.slice(0,80)}</div></td>
										<td>{r.category || 'General'}</td>
										<td><Badge bg={{'New':'success','Good':'primary','Used':'warning','Damaged':'secondary'}[r.condition] || 'secondary'}>{r.condition}</Badge></td>
										<td>{r.unit}</td>
										<td><div className="location-info"><strong>{r.location?.city}, {r.location?.state}</strong><br /><small className="text-muted">{r.location?.address}</small></div></td>
										<td>{r.image ? (<img alt="resource" style={{width:64,height:64,objectFit:'cover',borderRadius:6}} src={getImageSrc(r.image)} />) : (<span className="text-muted small">No image</span>)}</td>
										<td className="small">{r.createdAt ? new Date(r.createdAt).toLocaleString() : '-'}</td>
										<td>
											<div className="action-buttons">
												<Button variant="outline-primary" size="sm" className="me-1" onClick={()=>openDetails(r)} aria-label="Details"><Eye /></Button>
												<Button variant="outline-danger" size="sm" onClick={async ()=>{
													if(!window.confirm('Delete this resource?')) return;
													const token = localStorage.getItem('token');
													const res = await fetch(`${API_BASE_URL}/resources/${r._id}`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}` }});
													if (res.ok) fetchResources(); else alert(`Failed to delete: ${res.status}`);
												}} aria-label="Delete resource"><Trash /></Button>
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
				<Modal.Header closeButton><Modal.Title>Resource Details</Modal.Title></Modal.Header>
				<Modal.Body>
					{selected && (
						<>
							<Row>
								<Col md={8}>
									<div className="h5 mb-2">{selected.title}</div>
									<div className="text-muted mb-3">Category: {selected.category || 'General'} • Availability: <Badge bg={selected.available ? 'success':'secondary'}>{selected.available ? 'Available':'Unavailable'}</Badge></div>
									<div className="mb-3">{selected.description}</div>
									<div className="h6">Location</div>
									<ListGroup className="mb-3">
										<ListGroup.Item><span className="text-muted">Address:</span> {selected.location?.address || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">City/State:</span> {selected.location?.city || '-'}, {selected.location?.state || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">ZIP:</span> {selected.location?.zipCode || '-'}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">Coordinates:</span> {selected.location?.coordinates?.lat ?? '-'}, {selected.location?.coordinates?.lng ?? '-'}</ListGroup.Item>
									</ListGroup>
									<div className="h6">Meta</div>
									<ListGroup>
										<ListGroup.Item><span className="text-muted">Unit:</span> {selected.unit}</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">Condition:</span> {selected.condition}</ListGroup.Item>
										<ListGroup.Item>
															<span className="text-muted">Posted By:</span> {selected.createdBy ? (
																(() => {
																	// Handle case when createdBy is a string (user ID) or an object with _id
																	const userId = typeof selected.createdBy === 'string' ? selected.createdBy : selected.createdBy?._id;
																	
																	// If no user ID, show a dash
																	if (!userId) return '-';

																	// If we have the user data, display it
																	if (userProfiles[userId]) {
																		const user = userProfiles[userId];
																		return (
																			<>
																				<div>{user.name || user.email || 'User'}</div>
																				{user.email && user.email !== (user.name || '').toLowerCase() && 
																					<small className="text-muted">{user.email}</small>
																				}
																				<small className="text-muted d-block">ID: {userId}</small>
																			</>
																		);
																	}

																	// If we don't have the user data, try to fetch it
																	// But first check if createdBy has name/email directly
																	if (typeof selected.createdBy === 'object' && selected.createdBy) {
																		const name = selected.createdBy.name || 
																			(selected.createdBy.firstName || selected.createdBy.lastName) 
																			? `${selected.createdBy.firstName || ''} ${selected.createdBy.lastName || ''}`.trim() 
																			: '';
																		
																		if (name || selected.createdBy.email) {
																			// Cache this data to avoid refetching
																			setUserProfiles(prev => ({
																				...prev,
																				[userId]: {
																					name: name,
																					email: selected.createdBy.email
																				}
																			}));
																			
																			return (
																				<>
																					{name ? <div>{name}</div> : null}
																					{selected.createdBy.email && <small className="text-muted">{selected.createdBy.email}</small>}
																					<small className="text-muted d-block">ID: {userId}</small>
																				</>
																			);
																		}
																	}

																	// If we still don't have the data, try to fetch it
																	fetchUserProfile(userId);

																	// Show a simple user ID if we have it, otherwise just a dash
																	return userId ? `User (${userId.substring(0, 6)}...)` : '-';
																})()
															) : '-'}
										</ListGroup.Item>
										<ListGroup.Item><span className="text-muted">Posted At:</span> {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : '-'}</ListGroup.Item>
									</ListGroup>
								</Col>
								<Col md={4}>
									{selected.image ? (
										<img alt="resource" style={{width:'100%',borderRadius:8,objectFit:'cover'}} src={getImageSrc(selected.image)} />
									) : (
										<div className="text-muted">No image</div>
									)}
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

export default AdminResources; 