import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert, InputGroup, FormControl, Form, Button, Modal, ListGroup } from 'react-bootstrap';

const PublicShelters = () => {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [shelters, setShelters] = useState([]);
	const [search, setSearch] = useState('');
	const [filterStatus, setFilterStatus] = useState('');
	const [filterCity, setFilterCity] = useState('');
	const [showModal, setShowModal] = useState(false);
	const [selected, setSelected] = useState(null);

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	useEffect(() => {
		const fetchData = async () => {
			try {
				setLoading(true);
				setError('');
				let url = `${API_BASE_URL}/shelters?limit=100`;
				if (filterStatus) url += `&status=${encodeURIComponent(filterStatus)}`;
				if (filterCity) url += `&city=${encodeURIComponent(filterCity)}`;
				const res = await fetch(url);
				const data = await res.json();
				if (data.success) {
					let list = data.data;
					if (search) {
						const q = search.toLowerCase();
						list = list.filter(s => (
							s.name?.toLowerCase().includes(q) ||
							s.location?.city?.toLowerCase().includes(q) ||
							s.location?.state?.toLowerCase().includes(q)
						));
					}
					setShelters(list);
				} else {
					setError(data.message || 'Failed to load shelters');
				}
			} catch (e) {
				setError('Network error. Please try again.');
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [API_BASE_URL, search, filterStatus, filterCity]);

	const statusColor = (s) => ({ Open: 'success', Full: 'warning', Closed: 'secondary' }[s] || 'secondary');

	const openDetails = (s) => { setSelected(s); setShowModal(true); };

	const DetailRow = ({ label, value }) => (
		<Row className="mb-2">
			<Col md={4} className="text-muted">{label}</Col>
			<Col md={8}>{value}</Col>
		</Row>
	);

	return (
		<Container fluid>
			<div className="page-header">
				<h1>Shelters</h1>
				<p>Find nearby safe shelters</p>
			</div>

			<Row className="mb-3 g-2">
				<Col md={6}>
					<InputGroup>
						<FormControl placeholder="Search name, city, state..." value={search} onChange={(e)=>setSearch(e.target.value)} />
					</InputGroup>
				</Col>
				<Col md={3}>
					<Form.Select value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)}>
						<option value="">All Status</option>
						<option>Open</option>
						<option>Full</option>
						<option>Closed</option>
					</Form.Select>
				</Col>
				<Col md={3}>
					<FormControl placeholder="City filter" value={filterCity} onChange={(e)=>setFilterCity(e.target.value)} />
				</Col>
			</Row>

			{loading && (
				<div className="loading-container"><Spinner animation="border" /></div>
			)}
			{error && <Alert variant="danger">{error}</Alert>}

			<Row className="g-3">
				{shelters.map((s) => (
					<Col key={s._id} md={6} lg={4}>
						<Card className="public-card">
							<Card.Body>
								<div className="d-flex justify-content-between align-items-start">
									<div>
										<Card.Title className="h5 mb-1">{s.name}</Card.Title>
										<div className="text-muted small mb-2">{s.location?.city}, {s.location?.state}</div>
									</div>
									<Badge bg={statusColor(s.status)}>{s.status}</Badge>
								</div>
								<Card.Text className="mb-2" style={{ minHeight: 48 }}>{s.description?.slice(0, 120)}{(s.description?.length || 0) > 120 ? '…' : ''}</Card.Text>
								<div className="small text-muted mb-1">Capacity: {s.currentOccupancy}/{s.capacity}</div>
								<div className="small text-muted mb-3">Address: {s.location?.address}</div>
								<Button variant="primary" size="sm" onClick={()=>openDetails(s)}>View Details</Button>
							</Card.Body>
						</Card>
					</Col>
				))}
				{!loading && !error && shelters.length === 0 && (
					<Col xs={12}><Alert variant="info" className="mb-0">No shelters found.</Alert></Col>
				)}
			</Row>

			<Modal show={showModal} onHide={()=>setShowModal(false)} size="lg" centered>
				<Modal.Header closeButton>
					<Modal.Title>
						{selected?.name}
						{selected?.status && (<Badge bg={statusColor(selected.status)} className="ms-2">{selected.status}</Badge>)}
					</Modal.Title>
				</Modal.Header>
				<Modal.Body>
					{selected && (
						<>
							<DetailRow label="Description" value={selected.description || '-'} />
							<hr />
							<h6 className="mb-3">Location</h6>
							<DetailRow label="Address" value={selected.location?.address} />
							<DetailRow label="City/State" value={`${selected.location?.city || ''}, ${selected.location?.state || ''}`} />
							<DetailRow label="ZIP" value={selected.location?.zipCode || '-'} />
							<DetailRow label="Coordinates" value={`${selected.location?.coordinates?.lat ?? '-'}, ${selected.location?.coordinates?.lng ?? '-'}`} />
							<hr />
							<h6 className="mb-3">Capacity</h6>
							<DetailRow label="Capacity" value={selected.capacity ?? 0} />
							<DetailRow label="Current Occupancy" value={selected.currentOccupancy ?? 0} />
							<hr />
							<h6 className="mb-3">Contact & Amenities</h6>
							<DetailRow label="Phone" value={selected.contact?.phone || '-'} />
							<DetailRow label="Email" value={selected.contact?.email || '-'} />
							<div className="text-muted mb-1">Amenities</div>
							<ListGroup className="mb-2">
								{(selected.amenities || []).map((a,i)=>(<ListGroup.Item key={i}>{a}</ListGroup.Item>))}
								{(!selected.amenities || selected.amenities.length===0) && <div className="text-muted">-</div>}
							</ListGroup>
						</>
					)}
				</Modal.Body>
				<Modal.Footer>
					<Button variant="secondary" onClick={()=>setShowModal(false)}>Close</Button>
				</Modal.Footer>
			</Modal>
		</Container>
	);
};

export default PublicShelters; 