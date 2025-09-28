const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../middleware/auth');
const BankDetails = require('../models/BankDetails');
const { body, validationResult } = require('express-validator');
const qrcode = require('qrcode');

// @route   GET api/bank-details/public
// @desc    Get active bank details (public)
// @access  Public
router.get('/public', async (req, res) => {
    try {
        const activeAccounts = await BankDetails.find({ isActive: true });
        
        // Generate QR codes for each account if they don't have one
        const accountsWithQr = await Promise.all(activeAccounts.map(async (account) => {
            // If account already has a QR code, return as is
            if (account.qrCode) {
                return account;
            }
            
            // Generate new QR code for accounts without one
            try {
                const upiUrl = `upi://pay?pa=${encodeURIComponent(account.upiId)}&pn=${encodeURIComponent(account.accountHolderName)}&cu=INR`;
                const qrCodeDataUrl = await qrcode.toDataURL(upiUrl);
                
                // Update the account with the new QR code (but don't save it to preserve the original)
                return {
                    ...account.toObject(),
                    qrCode: qrCodeDataUrl
                };
            } catch (qrError) {
                console.error('Error generating QR code:', qrError);
                return account; // Return account without QR code if generation fails
            }
        }));
        
        res.json({ success: true, data: accountsWithQr });
    } catch (error) {
        console.error('Error fetching public bank details:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET api/bank-details
// @desc    Get all bank details (admin only)
// @access  Private/Admin
router.get('/', [protect, isAdmin], async (req, res) => {
    try {
        const bankDetails = await BankDetails.find({}).sort({ isActive: -1, createdAt: -1 });
        res.json({ success: true, data: bankDetails });
    } catch (error) {
        console.error('Error fetching bank details:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST api/bank-details
// @desc    Add new bank details (admin only)
// @access  Private/Admin
router.post('/', [
    protect,
    isAdmin,
    [
        body('accountHolderName', 'Account holder name is required').notEmpty(),
        body('accountNumber', 'Account number is required').notEmpty(),
        body('ifscCode', 'IFSC code is required').notEmpty(),
        body('bankName', 'Bank name is required').notEmpty(),
        body('branchName', 'Branch name is required').notEmpty(),
        body('upiId')
            .notEmpty().withMessage('UPI ID is required')
            .matches(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/, 'i')
            .withMessage('UPI ID must be in format: username@bankhandle (e.g., yourname@hdfcbank, yourname@ybl)')
    ]], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
        // Multiple active accounts are now allowed
        // Removed the logic that deactivates other accounts

        console.log('Request body:', req.body);
        
        // Validate UPI ID format
        const upiIdRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
        if (!upiIdRegex.test(req.body.upiId)) {
            console.error('Invalid UPI ID format:', req.body.upiId);
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid UPI ID format. It should be in the format username@bankname' 
            });
        }

        try {
            // Generate QR code
            const upiUrl = `upi://pay?pa=${encodeURIComponent(req.body.upiId)}&pn=${encodeURIComponent(req.body.accountHolderName)}&cu=INR`;
            console.log('Generating QR code for UPI URL:', upiUrl);
            
            const qrCodeDataUrl = await qrcode.toDataURL(upiUrl);
            console.log('QR code generated successfully');

            const bankDetails = new BankDetails({
                accountHolderName: req.body.accountHolderName,
                accountNumber: req.body.accountNumber,
                ifscCode: req.body.ifscCode,
                bankName: req.body.bankName,
                branchName: req.body.branchName,
                upiId: req.body.upiId,
                isActive: req.body.isActive || false,
                qrCode: qrCodeDataUrl
            });

            console.log('Saving bank details to database...');
            const savedDetails = await bankDetails.save();
            console.log('Bank details saved successfully:', savedDetails);
            
            res.status(201).json({ 
                success: true, 
                data: savedDetails 
            });
        } catch (dbError) {
            console.error('Database error:', dbError);
            throw dbError; // This will be caught by the outer catch
        }
    } catch (error) {
        console.error('Error in bank details route:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   PUT api/bank-details/:id
// @desc    Update bank details (admin only)
// @access  Private/Admin
router.put('/:id', [
    protect,
    isAdmin,
    [
        body('accountHolderName', 'Account holder name is required').notEmpty(),
        body('accountNumber', 'Account number is required').notEmpty(),
        body('ifscCode', 'IFSC code is required').notEmpty(),
        body('bankName', 'Bank name is required').notEmpty(),
        body('branchName', 'Branch name is required').notEmpty(),
        body('upiId')
            .notEmpty().withMessage('UPI ID is required')
            .matches(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/, 'i')
            .withMessage('UPI ID must be in format: username@bankhandle (e.g., yourname@hdfcbank, yourname@ybl)')
    ]], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
        const { id } = req.params;
        
        // Multiple active accounts are now allowed
        // Removed the logic that deactivates other accounts

        // Generate new QR code if UPI ID changed
        let updateData = { ...req.body };
        if (req.body.upiId) {
            const upiUrl = `upi://pay?pa=${encodeURIComponent(req.body.upiId)}&pn=${encodeURIComponent(req.body.accountHolderName)}&cu=INR`;
            const qrCodeDataUrl = await qrcode.toDataURL(upiUrl);
            updateData.qrCode = qrCodeDataUrl;
        }

        const updatedDetails = await BankDetails.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!updatedDetails) {
            return res.status(404).json({ success: false, message: 'Bank details not found' });
        }

        res.json({ success: true, data: updatedDetails });
    } catch (error) {
        console.error('Error updating bank details:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   DELETE api/bank-details/:id
// @desc    Delete bank details (admin only)
// @access  Private/Admin
router.delete('/:id', [protect, isAdmin], async (req, res) => {
    try {
        const deletedDetails = await BankDetails.findByIdAndDelete(req.params.id);
        
        if (!deletedDetails) {
            return res.status(404).json({ success: false, message: 'Bank details not found' });
        }

        res.json({ success: true, message: 'Bank details deleted successfully' });
    } catch (error) {
        console.error('Error deleting bank details:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
