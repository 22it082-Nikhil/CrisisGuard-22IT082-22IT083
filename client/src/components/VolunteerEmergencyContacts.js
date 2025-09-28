import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, InputGroup, FormControl } from 'react-bootstrap';

const VolunteerEmergencyContacts = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

    const categoryColor = (c) => ({
        'Police': 'primary',
        'Hospital': 'success',
        'Fire Dept': 'danger',
        'Government': 'info',
        'Other': 'secondary'
    }[c] || 'secondary');

    useEffect(() => {
        const fetchInitialContacts = async () => {
            try {
                setLoading(true); 
                setError('');
                const res = await fetch(`${API_BASE_URL}/emergency-contacts?limit=200`);
                const data = await res.json();
                if (data.success) {
                    setContacts(data.data);
                } else {
                    setError(data.message || 'Failed to load contacts');
                }
            } catch (e) {
                setError('Network error loading contacts');
            } finally {
                setLoading(false);
            }
        };

        fetchInitialContacts();

        // Subscribe to SSE for live updates
        const sse = new EventSource(`${API_BASE_URL}/emergency-contacts/stream`);

        const handleSseMessage = (event, handler) => {
            sse.addEventListener(event, (e) => {
                try {
                    const data = JSON.parse(e.data);
                    handler(data);
                } catch (err) { 
                    console.error(`Failed to parse SSE ${event} event:`, err); 
                }
            });
        };

        handleSseMessage('contact_created', (newContact) => {
            setContacts(prev => [newContact, ...prev]);
        });

        handleSseMessage('contact_updated', (updatedContact) => {
            setContacts(prev => prev.map(c => c._id === updatedContact._id ? updatedContact : c));
        });

        handleSseMessage('contact_deleted', (deletedContact) => {
            setContacts(prev => prev.filter(c => c._id !== deletedContact.id));
        });

        sse.onerror = () => {
            sse.close();
        };

        return () => {
            sse.close();
        };
    }, []);

    const filteredContacts = contacts.filter(c => {
        const q = search.toLowerCase();
        return (
            c.name?.toLowerCase().includes(q) ||
            c.city?.toLowerCase().includes(q) ||
            c.state?.toLowerCase().includes(q) ||
            c.category?.toLowerCase().includes(q)
        );
    });

    return (
        <Container fluid className="p-4">
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>Emergency Contacts</h1>
                        <p>Important contact information for emergency services and support</p>
                    </div>
                </Col>
            </Row>

            <Row className="mb-3 g-2">
                <Col md={6}>
                    <InputGroup>
                        <FormControl 
                            placeholder="Search by name, category, or location..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                        />
                    </InputGroup>
                </Col>
            </Row>

            <Card className="volunteer-card">
                <Card.Body>
                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" />
                            <p className="mt-2">Loading contacts...</p>
                        </div>
                    ) : error ? (
                        <Alert variant="danger">{error}</Alert>
                    ) : (
                        <div className="table-responsive">
                            <Table hover className="volunteer-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Contact Number</th>
                                        <th>Category</th>
                                        <th>Location</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredContacts.length > 0 ? (
                                        filteredContacts.map(contact => (
                                            <tr key={contact._id}>
                                                <td><strong>{contact.name}</strong></td>
                                                <td>{contact.contactNumber}</td>
                                                <td>
                                                    <Badge bg={categoryColor(contact.category)}>
                                                        {contact.category}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    {contact.city}{contact.state ? `, ${contact.state}` : ''}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-4 text-muted">
                                                No contacts found matching your search.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};

export default VolunteerEmergencyContacts;
