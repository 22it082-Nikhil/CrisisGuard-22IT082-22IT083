import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Spinner, Alert, Badge, InputGroup, FormControl } from 'react-bootstrap';
import { Eye, GeoAltFill } from 'react-bootstrap-icons';
import './DisasterManagement.css';

const PublicAllResources = () => {
	const [resources, setResources] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [selected, setSelected] = useState(null);

	const [filters, setFilters] = useState({ search:'', city:'', category:'', available:'all' });

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	const getImageSrc = (img) => {
		try {
			const arr = img?.data?.data;
			if (!arr || !arr.length) return '';
			const blob = new Blob([new Uint8Array(arr)], { type: img.contentType || 'image/*' });
			return URL.createObjectURL(blob);
		} catch { return ''; }
	};

	const fetchResources = async () => {
		try {
			setLoading(true); setError('');
			const params = new URLSearchParams();
			if (filters.city) params.append('city', filters.city);
			if (filters.category) params.append('category', filters.category);
			if (filters.available !== 'all') params.append('available', filters.available === 'true' ? 'true' : 'false');
			const url = `${API_BASE_URL}/resources${params.toString() ? `?${params.toString()}` : ''}`;
			const res = await fetch(url);
			const data = await res.json();
			if (data.success) setResources(data.data); else setError(data.message || 'Failed to load resources');
		} catch (e) { setError('Network error'); } finally { setLoading(false); }
	};

	useEffect(()=>{ fetchResources(); // eslint-disable-next-line
	}, [filters.city, filters.category, filters.available]);

	const filteredLocal = useMemo(()=>{
		if (!filters.search) return resources;
		const q = filters.search.toLowerCase();
		return resources.filter(r => (r.title||'').toLowerCase().includes(q) || (r.description||'').toLowerCase().includes(q) || (r.category||'').toLowerCase().includes(q) || (r.location?.city||'').toLowerCase().includes(q));
	}, [resources, filters.search]);

	return (
		<Container fluid>
			<div className="page-header">
				<h1>Community Resources</h1>
				<p>Browse all resources posted by community members</p>
			</div>

			<Row className="mb-3 g-2">
				<Col md={6}>
					<InputGroup>
						<FormControl placeholder="Search title, description, category, city..." value={filters.search} onChange={(e) => setFilters({...filters, search:e.target.value})} />
					</InputGroup>
				</Col>
				<Col md={2}>
					<Form.Select value={filters.city} onChange={(e)=>setFilters({...filters, city:e.target.value})}>
						<option value="">All Cities</option>
					</Form.Select>
				</Col>
				<Col md={2}>
					<Form.Select value={filters.category} onChange={(e)=>setFilters({...filters, category:e.target.value})}>
						<option value="">All Categories</option>
						<option>Food</option>
						<option>Water</option>
						<option>Medicine</option>
						<option>Clothing</option>
						<option>Shelter</option>
						<option>Other</option>
					</Form.Select>
				</Col>
				<Col md={2}>
					<Form.Select value={filters.available} onChange={(e)=>setFilters({...filters, available:e.target.value})}>
						<option value="all">All</option>
						<option value="true">Available</option>
						<option value="false">Unavailable</option>
					</Form.Select>
				</Col>
			</Row>

			{loading ? (
				<div className="loading-container"><Spinner animation="border" /></div>
			) : error ? (
				<Alert variant="danger">{error}</Alert>
			) : (
				<Row className="g-3">
					{filteredLocal.map(r => (
						<Col key={r._id} md={6} lg={4}>
							<Card className="public-card">
								<Card.Body>
									<div className="d-flex justify-content-between align-items-start">
										<div>
											<Card.Title className="h5 mb-1">{r.title}</Card.Title>
											<div className="text-muted small mb-2"><GeoAltFill /> {r.location?.city}{r.location?.state ? `, ${r.location.state}` : ''}</div>
										</div>
										<div>
											<Badge bg={r.available ? 'success' : 'secondary'}>{r.available ? 'Available' : 'Unavailable'}</Badge>
										</div>
									</div>
									<div className="mb-2"><Badge bg="info">{r.category || 'General'}</Badge></div>
									<Card.Text className="mb-3" style={{ minHeight: 48 }}>{r.description?.slice(0, 120)}{(r.description?.length || 0) > 120 ? '…' : ''}</Card.Text>
									<Button variant="primary" size="sm" className="w-100" onClick={()=>setSelected(r)}><Eye className="me-1" /> View Details</Button>
								</Card.Body>
							</Card>
						</Col>
					))}
					{!loading && !error && filteredLocal.length === 0 && (
						<Col xs={12}>
							<Alert variant="info" className="mb-0">No resources found.</Alert>
						</Col>
					)}
				</Row>
			)}

			<Modal show={!!selected} onHide={()=>setSelected(null)} size="lg" className="disaster-modal">
				<Modal.Header closeButton><Modal.Title>Resource Details</Modal.Title></Modal.Header>
				<Modal.Body>
					{selected && (
						<>
							<Row>
								<Col md={selected.image ? 7 : 12}>
									<h4>{selected.title}</h4>
									<p className="text-muted">{selected.description}</p>
									<div className="mb-2">
										<Badge bg="info" className="me-2">{selected.category || 'General'}</Badge>
										<Badge bg={selected.available ? 'success' : 'secondary'}>{selected.available ? 'Available' : 'Unavailable'}</Badge>
									</div>
									<Row className="mb-3">
										<Col md={4}><div className="detail-label">Quantity</div><div className="detail-value">{selected.quantity} {selected.unit}</div></Col>
										<Col md={4}><div className="detail-label">Condition</div><div className="detail-value">{selected.condition}</div></Col>
										<Col md={4}><div className="detail-label">Posted</div><div className="detail-value">{new Date(selected.createdAt).toLocaleString()}</div></Col>
									</Row>
									<div className="section-title">Location</div>
									<Row className="mb-3">
										<Col md={6}><div className="detail-label">Address</div><div className="detail-value">{selected.location?.address}</div></Col>
										<Col md={3}><div className="detail-label">City</div><div className="detail-value">{selected.location?.city}</div></Col>
										<Col md={3}><div className="detail-label">State</div><div className="detail-value">{selected.location?.state}</div></Col>
									</Row>
									<Row className="mb-3">
										<Col md={3}><div className="detail-label">ZIP</div><div className="detail-value">{selected.location?.zipCode}</div></Col>
										<Col md={4}><div className="detail-label">Latitude</div><div className="detail-value">{selected.location?.coordinates?.lat ?? '-'}</div></Col>
										<Col md={4}><div className="detail-label">Longitude</div><div className="detail-value">{selected.location?.coordinates?.lng ?? '-'}</div></Col>
									</Row>
									<div className="section-title">Contact</div>
									<Row>
										<Col md={6}><div className="detail-label">Phone</div><div className="detail-value">{selected.contact?.phone}</div></Col>
										<Col md={6}><div className="detail-label">Email</div><div className="detail-value">{selected.contact?.email}</div></Col>
									</Row>
								</Col>
								{selected.image && (
									<Col md={5} className="mt-3 mt-md-0">
										<img alt="resource" src={getImageSrc(selected.image)} style={{width:'100%', borderRadius:12}} />
									</Col>
								)}
							</Row>
						</>
					)}
				</Modal.Body>
			</Modal>
		</Container>
	);
};

export default PublicAllResources; 