import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, ListGroup, Alert, Form, InputGroup, FormControl } from 'react-bootstrap';

const PublicProfile = () => {
	const [user, setUser] = useState(null);
	const [edit, setEdit] = useState(false);
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState('');

	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	useEffect(() => {
		try {
			const raw = localStorage.getItem('userData');
			if (raw) setUser(JSON.parse(raw));
		} catch (e) { /* ignore */ }
	}, []);

	const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim();
	const roleLabel = (user?.role || '').charAt(0).toUpperCase() + (user?.role || '').slice(1);

	const [form, setForm] = useState({
		firstName: '',
		lastName: '',
		phone: '',
		location: {
			address: '',
			city: '',
			state: '',
			zipCode: ''
		},
		emergencyContacts: []
	});

	useEffect(() => {
		// Keep form in sync when user changes
		if (!user) return;
		setForm({
			firstName: user.firstName || '',
			lastName: user.lastName || '',
			phone: user.phone || '',
			location: {
				address: user.location?.address || '',
				city: user.location?.city || '',
				state: user.location?.state || '',
				zipCode: user.location?.zipCode || ''
			},
			emergencyContacts: user.emergencyContacts || []
		});
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [user && user._id]);

	const handleSave = async () => {
		try {
			setSaving(true); setMessage('');
			const token = localStorage.getItem('token');
			const res = await fetch(`${API_BASE_URL}/users/me`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
				body: JSON.stringify(form)
			});
			const data = await res.json();
			if (data.success) {
				setUser(data.user);
				localStorage.setItem('userData', JSON.stringify(data.user));
				setEdit(false);
				setMessage('Profile updated successfully');
			} else {
				setMessage(data.message || 'Failed to update profile');
			}
		} catch (e) {
			setMessage('Network error. Please try again.');
		} finally { setSaving(false); }
	};

	return (
		<Container fluid>
			<div className="page-header">
				<h1>My Profile</h1>
				<p>View and edit your account details</p>
			</div>

			{!user && <Alert variant="info">You're not logged in. Please log in to view your profile.</Alert>}
			{message && <Alert variant="info">{message}</Alert>}

			<Row className="g-3" style={{opacity: user ? 1 : 0.5, pointerEvents: user ? 'auto' : 'none'}}>
				<Col md={4}>
					<Card className="public-card">
						<Card.Body>
							<div className="d-flex align-items-center mb-3">
								<div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" style={{width:56,height:56,fontWeight:700}}>
									{((user && user.firstName?.[0]) || 'U').toUpperCase()}
								</div>
								<div className="ms-3">
									{edit ? (
										<>
											<InputGroup className="mb-2">
												<FormControl placeholder="First name" value={form.firstName} onChange={(e)=>setForm({...form,firstName:e.target.value})} />
											</InputGroup>
											<InputGroup>
												<FormControl placeholder="Last name" value={form.lastName} onChange={(e)=>setForm({...form,lastName:e.target.value})} />
											</InputGroup>
										</>
									) : (
										<>
											<div className="h5 mb-0">{fullName || 'User'}</div>
											<div className="text-muted small">{user?.email}</div>
										</>
									)}
								</div>
							</div>
							<div className="d-flex align-items-center justify-content-between">
								<Badge bg={user?.role === 'public' ? 'secondary' : user?.role === 'volunteer' ? 'success' : 'primary'}>
									{roleLabel || 'Public'}
								</Badge>
								<Button variant={edit? 'secondary':'primary'} size="sm" onClick={()=>setEdit(!edit)} disabled={!user}>{edit?'Cancel':'Edit'}</Button>
							</div>
						</Card.Body>
					</Card>
				</Col>

				<Col md={8}>
					<Card className="public-card">
						<Card.Body>
							<div className="h5 mb-3">Contact</div>
							{edit ? (
								<Form>
									<Row className="mb-3">
										<Col md={6}><Form.Label>Phone</Form.Label><Form.Control value={form.phone} onChange={(e)=>setForm({...form,phone:e.target.value})} /></Col>
									</Row>
									<div className="h5 mb-3 mt-2">Location</div>
									<Row className="mb-2"><Col md={12}><Form.Label>Address</Form.Label><Form.Control value={form.location.address} onChange={(e)=>setForm({...form,location:{...form.location,address:e.target.value}})} /></Col></Row>
									<Row className="mb-2"><Col md={6}><Form.Label>City</Form.Label><Form.Control value={form.location.city} onChange={(e)=>setForm({...form,location:{...form.location,city:e.target.value}})} /></Col><Col md={6}><Form.Label>State</Form.Label><Form.Control value={form.location.state} onChange={(e)=>setForm({...form,location:{...form.location,state:e.target.value}})} /></Col></Row>
									<Row className="mb-3"><Col md={6}><Form.Label>ZIP</Form.Label><Form.Control value={form.location.zipCode} onChange={(e)=>setForm({...form,location:{...form.location,zipCode:e.target.value}})} /></Col></Row>
								</Form>
							) : (
								<ListGroup variant="flush" className="mb-3">
									<ListGroup.Item className="d-flex justify-content-between align-items-start"><div className="text-muted">Email</div><div>{user?.email || '-'}</div></ListGroup.Item>
									<ListGroup.Item className="d-flex justify-content-between align-items-start"><div className="text-muted">Phone</div><div>{user?.phone || '-'}</div></ListGroup.Item>
								</ListGroup>
							)}

							<div className="h5 mb-3">Emergency Contacts</div>
							{edit ? (
								<>
									{(form.emergencyContacts || []).map((c, i) => (
										<Row className="mb-2" key={i}>
											<Col md={4}><Form.Control placeholder="Name" value={c.name} onChange={(e)=>{
												const list=[...form.emergencyContacts]; list[i]={...list[i],name:e.target.value}; setForm({...form,emergencyContacts:list});
											}} /></Col>
											<Col md={4}><Form.Control placeholder="Relationship" value={c.relationship} onChange={(e)=>{
												const list=[...form.emergencyContacts]; list[i]={...list[i],relationship:e.target.value}; setForm({...form,emergencyContacts:list});
											}} /></Col>
											<Col md={4}><Form.Control placeholder="Phone" value={c.phone} onChange={(e)=>{
												const list=[...form.emergencyContacts]; list[i]={...list[i],phone:e.target.value}; setForm({...form,emergencyContacts:list});
											}} /></Col>
										</Row>
									))}
									<Button variant="outline-primary" size="sm" onClick={() => setForm({...form, emergencyContacts:[...(form.emergencyContacts||[]), {name:'',relationship:'',phone:''}]})}>+ Add Contact</Button>
								</>
							) : (
								(Array.isArray(user?.emergencyContacts) && user.emergencyContacts.length > 0 ? (
									<ListGroup>
										{user.emergencyContacts.map((c, i) => (
											<ListGroup.Item key={i}>
												<div className="fw-semibold">{c.name} <span className="text-muted">({c.relationship})</span></div>
												<div className="small">Phone: {c.phone}</div>
												{c.email && <div className="small">Email: {c.email}</div>}
											</ListGroup.Item>
										))}
									</ListGroup>
								) : (
									<div className="text-muted">No emergency contacts added.</div>
								))
							)}

							{edit && (
								<div className="d-flex justify-content-end mt-3">
									<Button variant="primary" onClick={handleSave} disabled={saving || !user}>{saving?'Saving...':'Save Changes'}</Button>
								</div>
							)}
						</Card.Body>
					</Card>
				</Col>
			</Row>
		</Container>
	);
};

export default PublicProfile; 