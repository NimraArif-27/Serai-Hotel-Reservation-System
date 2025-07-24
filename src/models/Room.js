// const mongoose = require('mongoose');

// const roomSchema = new mongoose.Schema({
//   category: { type: String, enum: ['room', 'residence'] },
//   type: { type: String },
//   price: { type: Number},
//   count: { type: Number },
//   description: { type: String, default: '' },
//   images: { type: [String] }, // store image filenames
//   status: {
//   type: String,
//   default: 'available',
//   enum: ['available', 'booked']
// },
//   createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model('Room', roomSchema);


const mongoose = require('mongoose');
const RoomEntry = require('./RoomEntry');

const roomSchema = new mongoose.Schema({
  category: { type: String, enum: ['room', 'residence'] },
  type: { type: String },
  price: { type: Number },
  count: { type: Number },
  description: { type: String, default: '' },
  images: { type: [String] },
  status: {
    type: String,
    default: 'available',
    enum: ['available', 'booked']
  },
  createdAt: { type: Date, default: Date.now }
});

roomSchema.post('save', async function (doc) {
  console.log('✅ Save hook triggered');
  try {
    const existing = await RoomEntry.find({ type: doc.type });
    console.log('Room type:', doc.type);
    console.log('Existing entries for this type:', existing.length);

    if (existing.length > 0) return;

    const entries = [];
    for (let i = 1; i <= doc.count; i++) {
      entries.push({
        roomNumber: `${doc.type} ${i}`,
        type: doc.type
      });
    }

    await RoomEntry.insertMany(entries);
    console.log(`Generated ${entries.length} room entries for type: ${doc.type}`);
  } catch (err) {
    console.error('❌ Error generating room entries:', err);
  }
});


module.exports = mongoose.model('Room', roomSchema); // ✅ Export after everything
