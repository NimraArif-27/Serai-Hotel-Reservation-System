const mongoose = require('mongoose');

const roomEntrySchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  type: { type: String, required: true }, // e.g., "Deluxe"
  status: { type: String, default: 'available' }
});

module.exports = mongoose.model('RoomEntry', roomEntrySchema);
