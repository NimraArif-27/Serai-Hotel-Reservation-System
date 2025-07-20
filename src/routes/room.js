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

module.exports = router;
