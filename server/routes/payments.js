const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Validate environment variables
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    console.warn('⚠️  Razorpay credentials not found in environment variables. Using test credentials.');
}

// Initialize Razorpay with credentials from environment variables or use test credentials
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_RMFWr6UmVTDmPB',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'S1UYPWi0q6rfvY7QhkcoKlkH'
});

// Middleware to log requests
router.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// Create an order
router.post('/create-order', async (req, res) => {
    try {
        const { amount, currency = 'INR', receipt, notes } = req.body;
        
        // Validate request
        if (!amount || isNaN(amount) || amount < 100) { // Minimum 1 INR (100 paise)
            return res.status(400).json({
                success: false,
                message: 'Invalid amount. Minimum donation is ₹1.'
            });
        }
        
        const options = {
            amount: Math.round(amount), // amount in smallest currency unit (paise for INR)
            currency,
            receipt: receipt || `order_${Date.now()}`,
            payment_capture: 1, // auto capture payment
            notes: notes || {}
        };

        console.log('Creating order with options:', options);
        
        const order = await razorpay.orders.create(options);
        
        console.log('Order created:', order);
        
        res.json({
            success: true,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
                status: order.status,
                created_at: order.created_at,
                notes: order.notes
            },
            message: 'Order created successfully'
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create order',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
});

// Verify payment signature
router.post('/verify-payment', async (req, res) => {
    try {
        const { order_id, payment_id, signature } = req.body;
        
        if (!order_id || !payment_id || !signature) {
            return res.status(400).json({
                success: false,
                message: 'Missing required parameters'
            });
        }
        
        // Create the expected signature
        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'S1UYPWi0q6rfvY7QhkcoKlkH');
        hmac.update(order_id + '|' + payment_id);
        const generatedSignature = hmac.digest('hex');
        
        // Verify the signature
        const isSignatureValid = generatedSignature === signature;
        
        if (!isSignatureValid) {
            console.error('Invalid signature:', { received: signature, generated: generatedSignature });
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature',
                details: 'The payment verification failed due to a signature mismatch.'
            });
        }
        
        // Here you would typically save the payment details to your database
        // For example:
        /*
        try {
            await savePaymentToDatabase({
                orderId: order_id,
                paymentId: payment_id,
                amount: // get from database or request if needed,
                status: 'completed',
                userId: req.user?.id,
                metadata: req.body
            });
        } catch (dbError) {
            console.error('Error saving payment to database:', dbError);
            // Don't fail the request if database save fails, just log it
        }
        */
        
        console.log(`Payment verified: Order ${order_id}, Payment ${payment_id}`);
        
        res.json({
            success: true,
            message: 'Payment verified successfully',
            paymentId: payment_id,
            orderId: order_id,
            timestamp: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify payment',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// Webhook for payment events (optional but recommended)
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
    const signature = req.headers['x-razorpay-signature'];
    
    const hmac = crypto.createHmac('sha256', 'S1UYPWi0q6rfvY7QhkcoKlkH');
    hmac.update(JSON.stringify(req.body));
    const generatedSignature = hmac.digest('hex');
    
    if (generatedSignature === signature) {
        // Signature is valid
        const event = req.body.event;
        const payment = req.body.payload.payment.entity;
        
        // Handle different payment events
        switch (event) {
            case 'payment.captured':
                // Payment captured successfully
                // Update your database, send confirmation email, etc.
                console.log('Payment captured:', payment.id);
                break;
                
            case 'payment.failed':
                // Payment failed
                console.log('Payment failed:', payment.id);
                break;
                
            // Add more event handlers as needed
        }
        
        res.json({ status: 'ok' });
    } else {
        // Invalid signature
        res.status(400).json({ status: 'invalid signature' });
    }
});

module.exports = router;
