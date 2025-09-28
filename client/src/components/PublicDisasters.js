import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert, InputGroup, FormControl, Form, Button, Modal, ListGroup } from 'react-bootstrap';

const PublicDisasters = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [disasters, setDisasters] = useState([]);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('');
    const [filterSeverity, setFilterSeverity] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selected, setSelected] = useState(null);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError('');
                let url = `${API_BASE_URL}/disasters?limit=50`;
                if (filterType) url += `&type=${encodeURIComponent(filterType)}`;
                if (filterSeverity) url += `&severity=${encodeURIComponent(filterSeverity)}`;
                const res = await fetch(url);
                const data = await res.json();
                if (data.success) {
                    let list = data.data;
                    if (search) {
                        const q = search.toLowerCase();
                        list = list.filter(d => (
                            d.title?.toLowerCase().includes(q) ||
                            d.description?.toLowerCase().includes(q) ||
                            d.type?.toLowerCase().includes(q) ||
                            d.location?.city?.toLowerCase().includes(q)
                        ));
                    }
                    setDisasters(list);
                } else {
                    setError(data.message || 'Failed to load disasters');
                }
            } catch (e) {
                setError('Network error. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [API_BASE_URL, search, filterType, filterSeverity]);

    const severityColor = (s) => ({ Low: 'success', Medium: 'warning', High: 'danger', Critical: 'dark' }[s] || 'secondary');

    const openDetails = (d) => {
        setSelected(d);
        setShowModal(true);
    };

    const DetailRow = ({ label, value }) => (
        <Row className="mb-2">
            <Col md={4} className="text-muted">{label}</Col>
            <Col md={8}>{value}</Col>
        </Row>
    );

    return (
        <Container fluid>
            <div className="page-header">
                <h1>Disasters</h1>
                <p>Browse currently published disaster alerts</p>
            </div>

            <Row className="mb-3 g-2">
                <Col md={6}>
                    <InputGroup>
                        <FormControl placeholder="Search title, city, type..." value={search} onChange={(e) => setSearch(e.target.value)} />
                    </InputGroup>
                </Col>
                <Col md={3}>
                    <Form.Select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                        <option value="">All Types</option>
                        <option>Flood</option>
                        <option>Earthquake</option>
                        <option>Wildfire</option>
                        <option>Hurricane</option>
                        <option>Tsunami</option>
                        <option>Other</option>
                    </Form.Select>
                </Col>
                <Col md={3}>
                    <Form.Select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)}>
                        <option value="">All Severity</option>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                        <option>Critical</option>
                    </Form.Select>
                </Col>
            </Row>

            {loading && (
                <div className="loading-container">
                    <Spinner animation="border" />
                </div>
            )}
            {error && <Alert variant="danger">{error}</Alert>}

            <Row className="g-3">
                {disasters.map((d) => (
                    <Col key={d._id} md={6} lg={4}>
                        <Card className="public-card">
                            <Card.Body>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <Card.Title className="h5 mb-1">{d.title}</Card.Title>
                                        <div className="text-muted small mb-2">{d.type} • {d.location?.city}, {d.location?.state}</div>
                                    </div>
                                    <Badge bg={severityColor(d.severity)}>{d.severity}</Badge>
                                </div>
                                <Card.Text className="mb-2" style={{ minHeight: 48 }}>{d.description?.slice(0, 120)}{(d.description?.length || 0) > 120 ? '…' : ''}</Card.Text>
                                <div className="small text-muted mb-2">Start: {d.timeline?.startDate ? new Date(d.timeline.startDate).toLocaleString() : '-'}</div>
                                <div className="small text-muted mb-3">Status: {d.status}</div>
                                <Button variant="primary" size="sm" onClick={() => openDetails(d)}>View Details</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
                {!loading && !error && disasters.length === 0 && (
                    <Col xs={12}>
                        <Alert variant="info" className="mb-0">No disasters found.</Alert>
                    </Col>
                )}
            </Row>

            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>
                        {selected?.title}
                        {selected?.severity && (
                            <Badge bg={severityColor(selected.severity)} className="ms-2">{selected.severity}</Badge>
                        )}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selected && (
                        <>
                            <DetailRow label="Type" value={selected.type} />
                            <DetailRow label="Status" value={selected.status} />
                            <DetailRow label="Description" value={selected.description} />

                            <hr />
                            <h6 className="mb-3">Location</h6>
                            <DetailRow label="Address" value={selected.location?.address} />
                            <DetailRow label="City/State" value={`${selected.location?.city || ''}, ${selected.location?.state || ''}`} />
                            <DetailRow label="ZIP" value={selected.location?.zipCode || '-'} />
                            <DetailRow label="Coordinates" value={`${selected.location?.coordinates?.lat ?? '-'}, ${selected.location?.coordinates?.lng ?? '-'}`} />

                            <hr />
                            <h6 className="mb-3">Timeline</h6>
                            <DetailRow label="Start" value={selected.timeline?.startDate ? new Date(selected.timeline.startDate).toLocaleString() : '-'} />
                            <DetailRow label="End" value={selected.timeline?.endDate ? new Date(selected.timeline.endDate).toLocaleString() : '-'} />
                            <DetailRow label="Last Updated" value={selected.timeline?.lastUpdated ? new Date(selected.timeline.lastUpdated).toLocaleString() : '-'} />

                            <hr />
                            <h6 className="mb-3">Impact</h6>
                            <DetailRow label="Injured" value={selected.impact?.casualties?.injured ?? 0} />
                            <DetailRow label="Fatalities" value={selected.impact?.casualties?.fatalities ?? 0} />
                            <DetailRow label="Property Damage" value={selected.impact?.propertyDamage || '-'} />
                            {Array.isArray(selected.impact?.infrastructureAffected) && selected.impact.infrastructureAffected.length > 0 && (
                                <DetailRow label="Infrastructure Affected" value={selected.impact.infrastructureAffected.join(', ')} />
                            )}

                            <hr />
                            <h6 className="mb-3">Resources</h6>
                            <Row>
                                <Col md={4}>
                                    <div className="text-muted small mb-1">Required</div>
                                    <ListGroup variant="flush">
                                        {(selected.resources?.required || []).map((r, i) => <ListGroup.Item key={i}>{r}</ListGroup.Item>)}
                                        {(!selected.resources?.required || selected.resources.required.length === 0) && <div className="text-muted">-</div>}
                                    </ListGroup>
                                </Col>
                                <Col md={4}>
                                    <div className="text-muted small mb-1">Available</div>
                                    <ListGroup variant="flush">
                                        {(selected.resources?.available || []).map((r, i) => <ListGroup.Item key={i}>{r}</ListGroup.Item>)}
                                        {(!selected.resources?.available || selected.resources.available.length === 0) && <div className="text-muted">-</div>}
                                    </ListGroup>
                                </Col>
                                <Col md={4}>
                                    <div className="text-muted small mb-1">Needed</div>
                                    <ListGroup variant="flush">
                                        {(selected.resources?.needed || []).map((r, i) => <ListGroup.Item key={i}>{r}</ListGroup.Item>)}
                                        {(!selected.resources?.needed || selected.resources.needed.length === 0) && <div className="text-muted">-</div>}
                                    </ListGroup>
                                </Col>
                            </Row>

                            <hr />
                            <h6 className="mb-3">Evacuation</h6>
                            <DetailRow label="Required" value={selected.evacuationInfo?.isEvacuationRequired ? 'Yes' : 'No'} />
                            {Array.isArray(selected.evacuationInfo?.evacuationRoutes) && selected.evacuationInfo.evacuationRoutes.length > 0 && (
                                <DetailRow label="Routes" value={selected.evacuationInfo.evacuationRoutes.join(', ')} />
                            )}
                            {Array.isArray(selected.evacuationInfo?.evacuationCenters) && selected.evacuationInfo.evacuationCenters.length > 0 && (
                                <>
                                    <div className="text-muted">Evacuation Centers</div>
                                    <ListGroup className="mb-2">
                                        {selected.evacuationInfo.evacuationCenters.map((c, i) => (
                                            <ListGroup.Item key={i}>
                                                <div className="fw-semibold">{c.name}</div>
                                                <div className="small text-muted">{c.address}</div>
                                                <div className="small">Capacity: {c.capacity ?? '-'} • Occupancy: {c.currentOccupancy ?? '-'}</div>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                </>
                            )}

                            <hr />
                            <h6 className="mb-3">Contacts & Guidelines</h6>
                            <DetailRow label="Emergency Hotline" value={selected.contactInfo?.emergencyHotline || '-'} />
                            <DetailRow label="Command Center" value={selected.contactInfo?.commandCenter || '-'} />
                            <DetailRow label="Media Contact" value={selected.contactInfo?.mediaContact || '-'} />
                            {Array.isArray(selected.safetyGuidelines) && selected.safetyGuidelines.length > 0 && (
                                <>
                                    <div className="text-muted">Safety Guidelines</div>
                                    <ListGroup className="mb-2">
                                        {selected.safetyGuidelines.map((g, i) => (
                                            <ListGroup.Item key={i}>
                                                <div className="fw-semibold">{g.title}</div>
                                                <div className="small text-muted">Priority: {g.priority || '-'}</div>
                                                <div>{g.description}</div>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                </>
                            )}

                            <hr />
                            <h6 className="mb-3">Metadata</h6>
                            <DetailRow label="Created By" value={selected.createdBy ? `${selected.createdBy.firstName || ''} ${selected.createdBy.lastName || ''}`.trim() : '-'} />
                            <DetailRow label="Public" value={selected.isPublic ? 'Yes' : 'No'} />
                            <DetailRow label="Tags" value={(selected.tags || []).join(', ') || '-'} />
                            <DetailRow label="Created" value={selected.createdAt ? new Date(selected.createdAt).toLocaleString() : '-'} />
                            <DetailRow label="Updated" value={selected.updatedAt ? new Date(selected.updatedAt).toLocaleString() : '-'} />
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default PublicDisasters; 