import React, { useState, useEffect } from 'react';
import { 
    Container, 
    Button, 
    Form, 
    Modal, 
    Alert, 
    Row, 
    Col, 
    Card, 
    Badge, 
    Spinner,
    ListGroup,
    InputGroup
} from 'react-bootstrap';
import { 
    CashCoin, 
    CheckCircleFill, 
    XCircleFill,
    ArrowRight,
    QrCode,
    Search,
    Bank,
    CreditCard,
    PersonVcard,
    QrCodeScan,
    Copy
} from 'react-bootstrap-icons';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

const DonationComponent = () => {
    const [amount, setAmount] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [showDonationForm, setShowDonationForm] = useState(false);
    const [donationStatus, setDonationStatus] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [bankDetails, setBankDetails] = useState([]);
    const [loadingBankDetails, setLoadingBankDetails] = useState(true);
    const [showQrModal, setShowQrModal] = useState(false);
    const [currentQr, setCurrentQr] = useState({ qrCode: '', upiId: '' });

    // Load user data if available
    useEffect(() => {
        const loadUserData = () => {
            try {
                const userData = JSON.parse(localStorage.getItem('userData'));
                if (userData) {
                    setName(`${userData.firstName || ''} ${userData.lastName || ''}`.trim());
                    setEmail(userData.email || '');
                }
            } catch (error) {
                console.error('Error loading user data:', error);
            }
        };

        const fetchBankDetails = async () => {
            try {
                setLoadingBankDetails(true);
                setError(null);
                
                console.log('Fetching bank details from public endpoint...');
                const response = await fetch(`${API_BASE_URL}/bank-details/public`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                console.log('Response status:', response.status);
                
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    console.error('Error response:', errorData);
                    throw new Error(errorData.message || 'Failed to fetch bank details');
                }
                
                const result = await response.json();
                console.log('Bank details response:', result);
                
                // Handle response format
                if (result && Array.isArray(result.data)) {
                    setBankDetails(result.data);
                } else if (Array.isArray(result)) {
                    setBankDetails(result);
                } else {
                    throw new Error('Invalid bank details format received');
                }
            } catch (err) {
                console.error('Error fetching bank details:', err);
                setError('Failed to load bank details. Please try again later.');
            } finally {
                setLoadingBankDetails(false);
            }
        };

        loadUserData();
        fetchBankDetails();
    }, []);

    const handleShowQr = (qrCode, upiId) => {
        setCurrentQr({ qrCode, upiId });
        setShowQrModal(true);
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text)
            .then(() => {
                // Optional: Show a toast or feedback to user
                console.log('Copied to clipboard');
            })
            .catch(err => {
                console.error('Failed to copy text: ', err);
            });
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => {
                resolve(true);
            };
            script.onerror = () => {
                resolve(false);
            };
            document.body.appendChild(script);
        });
    };

    const handleDonation = async (e) => {
        e.preventDefault();
        
        if (!amount || isNaN(amount) || amount < 10) {
            setDonationStatus('error');
            setError('Please enter a valid amount (minimum ₹10)');
            return;
        }

        setIsLoading(true);
        setError(null);
        setDonationStatus(null);

        try {
            // 1. Load Razorpay script
            const isScriptLoaded = await loadRazorpayScript();
            if (!isScriptLoaded) {
                throw new Error('Razorpay SDK failed to load. Please check your internet connection.');
            }

            // 2. Create order on your server
            const apiBaseUrl = 'http://localhost:5050';
            const response = await fetch(`${apiBaseUrl}/api/create-order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    amount: parseFloat(amount) * 100, // Convert to paise
                    currency: 'INR',
                    receipt: 'donation_' + Date.now(),
                    notes: {
                        name,
                        email
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('Server error:', errorData);
                throw new Error(errorData.message || 'Failed to create order');
            }

            const orderData = await response.json();
            console.log('Order created:', orderData);
            
            if (!orderData.order || !orderData.order.id) {
                throw new Error('Invalid order data received from server');
            }

            // 3. Open Razorpay checkout
            const options = {
                key: 'rzp_test_RMFWr6UmVTDmPB', // Your test key ID
                amount: orderData.amount,
                currency: orderData.currency,
                name: 'CrisisGuard Donation',
                description: 'Donation for disaster relief',
                order_id: orderData.id,
                handler: async function (response) {
                    // Handle successful payment
                    try {
                        const verifyResponse = await fetch(`${apiBaseUrl}/api/verify-payment`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${localStorage.getItem('token')}`
                            },
                            body: JSON.stringify({
                                order_id: response.razorpay_order_id,
                                payment_id: response.razorpay_payment_id,
                                signature: response.razorpay_signature
                            })
                        });

                        const result = await verifyResponse.json();
                        
                        if (result.success) {
                            setDonationStatus('success');
                            setShowDonationForm(false);
                            // Reset form
                            setAmount('');
                        } else {
                            setDonationStatus('error');
                        }
                    } catch (error) {
                        console.error('Payment verification failed:', error);
                        setDonationStatus('error');
                    }
                },
                prefill: {
                    name: name || '',
                    email: email || '',
                    contact: '' // You can add contact field if needed
                },
                theme: {
                    color: '#0d6efd' // Your brand color
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
            
        } catch (error) {
            console.error('Donation error:', error);
            setError(error.message || 'Failed to process donation');
            setDonationStatus('error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Container fluid className="py-4">
            <Row className="mb-4">
                <Col>
                    <div className="page-header">
                        <h1>Make a Donation</h1>
                        <p>Support our cause by making a secure donation</p>
                    </div>
                </Col>
                <Col xs="auto">
                    <Button 
                        variant="primary" 
                        className="create-button"
                        onClick={() => setShowDonationForm(true)}
                    >
                        <CashCoin className="me-1" /> Donate Now
                    </Button>
                </Col>
            </Row>

            {/* Bank Accounts Section */}
            <Card className="mb-4">
                <Card.Body>
                    <h5 className="mb-4">Bank Transfer Details</h5>
                    {loadingBankDetails ? (
                        <div className="text-center py-4">
                            <Spinner animation="border" />
                            <p className="mt-2">Loading bank details...</p>
                        </div>
                    ) : error ? (
                        <Alert variant="danger">{error}</Alert>
                    ) : (
                        <Row>
                            {bankDetails.map((bank, index) => (
                                <Col md={6} key={bank._id} className="mb-4">
                                    <Card className="h-100">
                                        <Card.Body>
                                            <div className="d-flex justify-content-between align-items-start mb-3">
                                                <div>
                                                    <h5 className="mb-1">{bank.bankName}</h5>
                                                    <div className="text-muted small">Account Holder: {bank.accountHolderName}</div>
                                                </div>
                                                <Badge bg={bank.isActive ? 'success' : 'secondary'}>
                                                    {bank.isActive ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </div>
                                            
                                            <ListGroup variant="flush" className="mb-3">
                                                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                                    <span>Account Number</span>
                                                    <div>
                                                        <span className="me-2">•••• {bank.accountNumber?.slice(-4)}</span>
                                                        <Button 
                                                            variant="link" 
                                                            size="sm" 
                                                            className="p-0"
                                                            onClick={() => copyToClipboard(bank.accountNumber)}
                                                            title="Copy to clipboard"
                                                        >
                                                            <Copy size={14} />
                                                        </Button>
                                                    </div>
                                                </ListGroup.Item>
                                                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                                    <span>IFSC Code</span>
                                                    <div>
                                                        <span className="me-2">{bank.ifscCode}</span>
                                                        <Button 
                                                            variant="link" 
                                                            size="sm" 
                                                            className="p-0"
                                                            onClick={() => copyToClipboard(bank.ifscCode)}
                                                            title="Copy to clipboard"
                                                        >
                                                            <Copy size={14} />
                                                        </Button>
                                                    </div>
                                                </ListGroup.Item>
                                                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                                    <span>Branch</span>
                                                    <span>{bank.branchName}</span>
                                                </ListGroup.Item>
                                                {bank.upiId && (
                                                    <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                                        <span>UPI ID</span>
                                                        <div>
                                                            <span className="me-2">{bank.upiId}</span>
                                                            <Button 
                                                                variant="link" 
                                                                size="sm" 
                                                                className="p-0 me-2"
                                                                onClick={() => copyToClipboard(bank.upiId)}
                                                                title="Copy UPI ID"
                                                            >
                                                                <Copy size={14} />
                                                            </Button>
                                                            <Button 
                                                                variant="link" 
                                                                size="sm" 
                                                                className="p-0"
                                                                onClick={() => handleShowQr(bank.qrCode, bank.upiId)}
                                                                title="Show QR Code"
                                                            >
                                                                <QrCode size={16} />
                                                            </Button>
                                                        </div>
                                                    </ListGroup.Item>
                                                )}
                                            </ListGroup>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    )}
                </Card.Body>
            </Card>

            {/* Donation Form Modal */}
            <Modal show={showDonationForm} onHide={() => setShowDonationForm(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Make a Donation</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {donationStatus === 'success' ? (
                        <Alert variant="success" className="d-flex align-items-center">
                            <CheckCircleFill className="me-2" size={24} />
                            <div>
                                <h5>Thank you for your donation!</h5>
                                <p className="mb-0">Your contribution will help us make a difference.</p>
                            </div>
                        </Alert>
                    ) : donationStatus === 'error' ? (
                        <Alert variant="danger" className="d-flex align-items-center">
                            <XCircleFill className="me-2" size={24} />
                            <div>
                                <h5>Donation Failed</h5>
                                <p className="mb-0">{error || 'An error occurred while processing your donation.'}</p>
                            </div>
                        </Alert>
                    ) : (
                        <Form onSubmit={handleDonation}>
                            <Form.Group className="mb-3">
                                <Form.Label>Amount (₹)</Form.Label>
                                <Form.Control 
                                    type="number" 
                                    value={amount} 
                                    onChange={(e) => setAmount(e.target.value)} 
                                    placeholder="Enter amount"
                                    min="10"
                                    required
                                />
                                <Form.Text className="text-muted">Minimum donation amount is ₹10</Form.Text>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Full Name</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    value={name} 
                                    onChange={(e) => setName(e.target.value)} 
                                    placeholder="Your name"
                                    required
                                />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Label>Email</Form.Label>
                                <Form.Control 
                                    type="email" 
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)} 
                                    placeholder="your@email.com"
                                    required
                                />
                            </Form.Group>

                            <div className="d-grid gap-2">
                                <Button 
                                    variant="primary" 
                                    type="submit" 
                                    size="lg"
                                    disabled={isLoading}
                                    className="d-flex align-items-center justify-content-center"
                                >
                                    {isLoading ? (
                                        <Spinner size="sm" className="me-2" />
                                    ) : (
                                        <CashCoin className="me-2" />
                                    )}
                                    {isLoading ? 'Processing...' : 'Donate Now'}
                                </Button>
                            </div>
                        </Form>
                    )}
                </Modal.Body>
            </Modal>

            {/* QR Code Modal */}
            <Modal show={showQrModal} onHide={() => setShowQrModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>UPI QR Code</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center">
                    {currentQr.qrCode ? (
                        <>
                            <div className="d-flex justify-content-center mb-3">
                                <img 
                                    src={currentQr.qrCode} 
                                    alt="UPI QR Code" 
                                    className="img-fluid border rounded p-2"
                                    style={{ maxWidth: '250px', backgroundColor: 'white' }}
                                />
                            </div>
                            <div className="d-flex align-items-center justify-content-center">
                                <code className="me-2">{currentQr.upiId}</code>
                                <Button 
                                    variant="link" 
                                    size="sm" 
                                    className="p-0"
                                    onClick={() => copyToClipboard(currentQr.upiId)}
                                    title="Copy UPI ID"
                                >
                                    <Copy size={16} />
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="py-4">
                            <XCircleFill size={48} className="text-danger mb-3" />
                            <p>QR Code not available</p>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer className="justify-content-center">
                    <Button 
                        variant="outline-secondary" 
                        onClick={() => setShowQrModal(false)}
                    >
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default DonationComponent;
