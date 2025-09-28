const mongoose = require('mongoose');

const bankDetailsSchema = new mongoose.Schema({
    accountHolderName: {
        type: String,
        required: [true, 'Account holder name is required'],
        trim: true
    },
    accountNumber: {
        type: String,
        required: [true, 'Account number is required'],
        trim: true
    },
    ifscCode: {
        type: String,
        required: [true, 'IFSC code is required'],
        trim: true,
        uppercase: true
    },
    bankName: {
        type: String,
        required: [true, 'Bank name is required'],
        trim: true
    },
    branchName: {
        type: String,
        required: [true, 'Branch name is required'],
        trim: true
    },
    upiId: {
        type: String,
        required: [true, 'UPI ID is required'],
        trim: true,
        lowercase: true,
        match: [/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/, 'Please enter a valid UPI ID']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    qrCode: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt field before saving
bankDetailsSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Generate QR code before saving
bankDetailsSchema.pre('save', async function(next) {
    if (this.isModified('upiId')) {
        try {
            // We'll generate the QR code URL here
            const upiUrl = `upi://pay?pa=${encodeURIComponent(this.upiId)}&pn=${encodeURIComponent(this.accountHolderName)}&cu=INR`;
            // In a real app, you might want to use a QR code generation library
            // For now, we'll just store the UPI URL
            this.qrCode = upiUrl;
        } catch (error) {
            console.error('Error generating QR code:', error);
            // Don't fail the save if QR code generation fails
        }
    }
    next();
});

module.exports = mongoose.model('BankDetails', bankDetailsSchema);
