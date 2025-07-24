const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  category: { type: String, enum: ['room', 'residence'] },
  type: { type: String },
  price: { type: Number},
  count: { type: Number },
  description: { type: String, default: '' },
  images: { type: [String] }, // store image filenames
  status: {
  type: String,
  default: 'available',
  enum: ['available', 'booked']
},
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Room', roomSchema);

