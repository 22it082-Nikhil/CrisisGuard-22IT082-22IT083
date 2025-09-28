const mongoose = require('mongoose');

const sosSchema = new mongoose.Schema({
	title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
	description: { type: String, required: [true, 'Description is required'], maxlength: 2000 },
	priority: { type: String, enum: ['Low','Medium','High','Critical'], default: 'High' },
	status: { type: String, enum: ['Open','In Progress','Resolved','Closed'], default: 'Open' },
	location: {
		address: { type: String, default: '' },
		city: { type: String, default: '' },
		state: { type: String, default: '' },
		zipCode: { type: String, default: '' },
		coordinates: {
			lat: { type: Number },
			lng: { type: Number }
		}
	},
	contact: {
		phone: { type: String, default: '' },
		email: { type: String, default: '' }
	},
	createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

sosSchema.index({ 'location.city': 1, priority: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('SOS', sosSchema); 