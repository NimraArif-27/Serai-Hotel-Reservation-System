const express = require('express');
const router = express.Router();
const multer = require('multer');
const Room = require('../models/Room');
const path = require('path');

// Configure multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + file.originalname;
    cb(null, uniqueSuffix);
  }
});

const upload = multer({ storage: storage });

// Route: POST /api/rooms (room with 1 image)
router.post('/room', upload.single('images'), async (req, res) => {
  try {
    const { category, type, price, count } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const imageFilename = req.file.filename;

    const newRoom = new Room({
      category,
      type,
      price,
      count,
      status: req.body.status || 'available' ,
      images: [imageFilename]
    });

    await newRoom.save();
    res.status(201).json({ message: 'Room added with image.' });
  } catch (err) {
    console.error('Error saving room:', err);
    console.error('Error in POST /room:', err);
    res.status(500).json({ error: 'Failed to add room.' });
  }
});


// Route: POST /api/rooms/residence (residence with 3 images)
router.post('/residence', upload.array('images', 3), async (req, res) => {
  try {
    const { category, type, price, count, description } = req.body;
    const imageFilenames = req.files.map(file => file.filename);
    if (!req.files || req.files.length !== 3) {
  return res.status(400).json({ error: '3 images required' });
}

    const newRoom = new Room({
      category,
      type,
      price,
      count,
      status: req.body.status || 'available' ,
      description,
      images: imageFilenames
    });

    await newRoom.save();
    res.status(201).json({ message: 'Residence added with images.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add residence.' });
  }
});

// POST /api/rooms/check-availability
router.post("/check-availability", async (req, res) => {
  try {
    let { roomType, roomCount } = req.body;

    if (!roomType || !roomCount) {
      return res.status(400).json({ message: "Missing room type or count" });
    }

    roomCount = parseInt(roomCount);
    if (isNaN(roomCount)) {
      return res.status(400).json({ message: "Invalid room count" });
    }

    const room = await Room.findOne({
      type: { $regex: new RegExp(`^${roomType.trim()}$`, "i") } // 🔥 Case-insensitive match
    });

    if (!room) {
      return res.status(404).json({ available: false, message: "❌ Room type is not found in DB" });
    }

    if (room.count >= roomCount) {
      return res.status(200).json({
        available: true,
        message: `${roomCount} ${room.type}(s) are available.`,
      });
    } else if (room.count > 0) {
      return res.status(200).json({
        available: false,
        message: `Only ${room.count} ${room.type}(s) available.`,
      });
    } else {
      return res.status(200).json({
        available: false,
        message: `${room.type} is not available.`,
      });
    }
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ available: false, message: "Server error" });
  }
});





// GET all rooms
router.get('/', async (req, res) => {
  try {
    const rooms = await Room.find(); // This gets all rooms
    res.json(rooms);
  } catch (err) {
    console.error('Failed to fetch rooms:', err);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});
//route for get room count
// Route: GET /api/rooms/count-only-rooms
router.get('/count/only-rooms', async (req, res) => {
  try {
    const rooms = await Room.find({ category: 'room' });
    const totalRoomCount = rooms.reduce((sum, room) => sum + (room.count || 0), 0);
    res.json({ totalRooms: totalRoomCount });
  } catch (err) {
    console.error('Error counting total rooms:', err);
    res.status(500).json({ error: 'Failed to count rooms' });
  }
});
// Route: Get total count of residences
router.get('/count/only-residences', async (req, res) => {
  try {
    const residences = await Room.find({ category: 'residence' });
    const totalResidenceCount = residences.reduce((sum, r) => sum + (r.count || 0), 0);
    res.json({ totalResidences: totalResidenceCount });
  } catch (err) {
    console.error('Error counting residences:', err);
    res.status(500).json({ error: 'Failed to count residences' });
  }
});
// GET only room type and price (for dropdown)
router.get('/types', async (req, res) => {
  try {
    const rooms = await Room.find({}, 'type price').lean(); // Only fetch type and price
    res.json(rooms);
  } catch (err) {
    console.error('Failed to fetch room types:', err);
    res.status(500).json({ error: 'Failed to fetch room types' });
  }
});





// Route: PUT /api/rooms/:id (Edit only price and count)
router.put('/:id', async (req, res) => {
  try {
    const { price, count } = req.body;

    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      { price, count },
      { new: true }
    );

    if (!updatedRoom) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json(updatedRoom);
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).json({ error: 'Failed to update room' });
  }
});


// Decrease room count by 1
router.patch('/decrease/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const room = await Room.findById(id);
    if (!room) return res.status(404).json({ error: 'Room not found' });

    if (room.count <= 0) {
      return res.status(400).json({ error: 'No rooms left to remove' });
    }

    room.count -= 1;
    await room.save();
    res.json({ message: 'Count decreased', newCount: room.count });
  } catch (err) {
    console.error('Count update error:', err);
    res.status(500).json({ error: 'Failed to update count' });
  }
});


// DELETE a room by ID
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Room.findByIdAndDelete(id);
    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Failed to delete room' });
  }
});


module.exports = router;
