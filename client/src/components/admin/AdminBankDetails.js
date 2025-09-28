import React, { useState, useEffect } from 'react';
import { 
    Container, 
    Row, 
    Col, 
    Card, 
    Button, 
    Table, 
    Modal, 
    Form, 
    Alert, 
    Badge,
    Spinner,
    InputGroup,
    FormControl
} from 'react-bootstrap';
import { 
    PencilSquare as Pencil, 
    Trash,
    QrCode,
    Plus,
    CheckCircle,
    XCircle,
    BoxArrowUpRight
} from 'react-bootstrap-icons';
import axios from 'axios';
import { toast } from 'react-toastify';

const AdminBankDetails = () => {
    const [bankDetails, setBankDetails] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [showQrModal, setShowQrModal] = useState(false);
    const [currentQr, setCurrentQr] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        accountHolderName: '',
        accountNumber: '',
        ifscCode: '',
        bankName: '',
        branchName: '',
        upiId: '',
        isActive: false
    });
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState('');

    // Fetch bank details
    const fetchBankDetails = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/bank-details`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBankDetails(response.data.data || []);
        } catch (error) {
            console.error('Error fetching bank details:', error);
            toast.error('Failed to load bank details');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBankDetails();
    }, []);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No authentication token found. Please log in again.');
            }

            // Prepare the data to send
            const dataToSend = {
                accountHolderName: formData.accountHolderName,
                accountNumber: formData.accountNumber,
                ifscCode: formData.ifscCode,
                bankName: formData.bankName,
                branchName: formData.branchName,
                upiId: formData.upiId,
                isActive: formData.isActive || false
            };

            console.log('Submitting form data:', dataToSend);

            const config = {
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                }
            };
            
            if (editMode) {
                const response = await axios.put(
                    `${process.env.REACT_APP_API_BASE_URL}/bank-details/${currentId}`, 
                    dataToSend, 
                    config
                );
                console.log('Update response:', response.data);
                toast.success('Bank details updated successfully');
            } else {
                const response = await axios.post(
                    `${process.env.REACT_APP_API_BASE_URL}/bank-details`, 
                    dataToSend, 
                    config
                );
                console.log('Create response:', response.data);
                toast.success('Bank details added successfully');
            }

            setShowModal(false);
            fetchBankDetails();
        } catch (error) {
            console.error('Error saving bank details:', error);
            
            let errorMessage = 'Failed to save bank details';
            
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
                console.error('Response headers:', error.response.headers);
                
                if (error.response.data && error.response.data.errors) {
                    // Handle validation errors
                    errorMessage = error.response.data.errors
                        .map(err => err.msg || err.message)
                        .join('\n');
                } else if (error.response.data && error.response.data.message) {
                    errorMessage = error.response.data.message;
                }
            } else if (error.request) {
                // The request was made but no response was received
                console.error('No response received:', error.request);
                errorMessage = 'No response from server. Please check your connection.';
            } else {
                // Something happened in setting up the request that triggered an Error
                console.error('Error message:', error.message);
                errorMessage = error.message || 'An error occurred while processing your request.';
            }
            
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (detail) => {
        setFormData({
            accountHolderName: detail.accountHolderName,
            accountNumber: detail.accountNumber,
            ifscCode: detail.ifscCode,
            bankName: detail.bankName,
            branchName: detail.branchName,
            upiId: detail.upiId,
            isActive: detail.isActive
        });
        setEditMode(true);
        setCurrentId(detail._id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete these bank details?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`${process.env.REACT_APP_API_BASE_URL}/bank-details/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('Bank details deleted successfully');
                fetchBankDetails();
            } catch (error) {
                console.error('Error deleting bank details:', error);
                toast.error('Failed to delete bank details');
            }
        }
    };

    const handleShowQr = (qrCode, upiId) => {
        setCurrentQr({ qrCode, upiId });
        setShowQrModal(true);
    };

    const handleAddNew = () => {
        setEditMode(false);
        setFormData({
            accountHolderName: '',
            accountNumber: '',
            ifscCode: '',
            bankName: '',
            branchName: '',
            upiId: '',
            isActive: false
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({
            accountHolderName: '',
            accountNumber: '',
            ifscCode: '',
            bankName: '',
            branchName: '',
            upiId: '',
            isActive: false
        });
        setEditMode(false);
        setCurrentId('');
        setError('');
    };

    return (
        <Container fluid>
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>Bank Account Management</h1>
                        <p>Add and manage bank accounts for receiving donations</p>
                    </div>
                </Col>
                <Col xs="auto">
                    <Button 
                        variant="primary" 
                        className="create-button" 
                        onClick={handleAddNew}
                    >
                        <Plus size={18} className="me-1" /> Add Bank Account
                    </Button>
                </Col>
            </Row>

            <Card className="disasters-table-card">
                <Card.Body>
                    {isLoading ? (
                        <div className="loading-container">
                            <Spinner animation="border" />
                        </div>
                    ) : error ? (
                        <Alert variant="danger">{error}</Alert>
                    ) : bankDetails.length === 0 ? (
                        <Alert variant="info">No bank accounts found. Add your first bank account to get started.</Alert>
                    ) : (
                        <Table responsive hover className="disasters-table">
                            <thead>
                                <tr>
                                    <th>Account Holder</th>
                                    <th>Bank & Branch</th>
                                    <th>IFSC Code</th>
                                    <th>Account Number</th>
                                    <th>UPI ID</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bankDetails.map((detail) => (
                                    <tr key={detail._id}>
                                        <td>
                                            <strong>{detail.accountHolderName}</strong>
                                            <div className="text-muted small">{detail.bankName}</div>
                                        </td>
                                        <td>
                                            <div className="location-info">
                                                <strong>{detail.bankName}</strong>
                                                <br />
                                                <small className="text-muted">{detail.branchName}</small>
                                            </div>
                                        </td>
                                        <td>
                                            <code>{detail.ifscCode || '-'}</code>
                                        </td>
                                        <td>
                                            {detail.accountNumber ? `•••• ${detail.accountNumber.slice(-4)}` : 'N/A'}
                                        </td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                {detail.upiId}
                                                {detail.qrCode && (
                                                    <Button 
                                                        variant="link" 
                                                        size="sm" 
                                                        className="p-0 ms-1"
                                                        onClick={() => handleShowQr(detail.qrCode, detail.upiId)}
                                                        aria-label="View QR code"
                                                    >
                                                        <QrCode size={16} />
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <Badge bg={detail.isActive ? 'success' : 'secondary'}>
                                                {detail.isActive ? 'Active' : 'Inactive'}
                                            </Badge>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <Button 
                                                    variant="outline-info" 
                                                    size="sm" 
                                                    className="me-1"
                                                    onClick={() => handleEdit(detail)}
                                                    aria-label="Edit bank details"
                                                >
                                                    <Pencil />
                                                </Button>
                                                <Button 
                                                    variant="outline-danger" 
                                                    size="sm"
                                                    onClick={() => handleDelete(detail._id)}
                                                    aria-label="Delete bank details"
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

            {/* Add/Edit Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" className="disaster-modal">
                <Modal.Header closeButton>
                    <Modal.Title>{editMode ? 'Edit' : 'Add New'} Bank Account</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <Alert variant="danger">{error}</Alert>}
                    
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Account Holder Name *</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="accountHolderName"
                                        value={formData.accountHolderName}
                                        onChange={handleInputChange}
                                        required 
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Account Number *</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="accountNumber"
                                        value={formData.accountNumber}
                                        onChange={handleInputChange}
                                        required 
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>IFSC Code *</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="ifscCode"
                                        value={formData.ifscCode}
                                        onChange={handleInputChange}
                                        required 
                                        placeholder="e.g., HDFC0001234"
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Bank Name *</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="bankName"
                                        value={formData.bankName}
                                        onChange={handleInputChange}
                                        required 
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Branch Name *</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="branchName"
                                        value={formData.branchName}
                                        onChange={handleInputChange}
                                        required 
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>UPI ID *</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        name="upiId"
                                        value={formData.upiId}
                                        onChange={handleInputChange}
                                        required 
                                        placeholder="username@bankhandle"
                                    />
                                    <Form.Text className="text-muted">
                                        Example: yourname@hdfcbank or yourname@ybl
                                    </Form.Text>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group className="mb-3">
                            <Form.Check 
                                type="checkbox" 
                                label="Set as active account"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleInputChange}
                            />
                            <Form.Text className="text-muted">
                                Active accounts will be visible to users for making donations.
                            </Form.Text>
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button 
                        variant="secondary" 
                        onClick={() => setShowModal(false)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button 
                        variant="primary" 
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner as="span" size="sm" animation="border" role="status" className="me-1" />
                                {editMode ? 'Saving...' : 'Adding...'}
                            </>
                        ) : editMode ? (
                            'Save Changes'
                        ) : (
                            'Add Bank Account'
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* QR Code Modal */}
            <Modal show={showQrModal} onHide={() => setShowQrModal(false)} centered className="disaster-modal">
                <Modal.Header closeButton>
                    <Modal.Title>UPI QR Code</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center">
                    <p className="mb-3">Scan this QR code to make a payment to:</p>
                    <p><strong>{currentQr.upiId}</strong></p>
                    <div className="d-flex justify-content-center mb-3">
                        <img src={currentQr.qrCode} alt="UPI QR Code" style={{ maxWidth: '200px' }} />
                    </div>
                    <Button 
                        variant="outline-primary" 
                        className="mt-2"
                        onClick={() => {
                            navigator.clipboard.writeText(currentQr.upiId);
                            toast.success('UPI ID copied to clipboard');
                        }}
                    >
                        <BoxArrowUpRight className="me-1" /> Copy UPI ID
                    </Button>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowQrModal(false)}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default AdminBankDetails;
