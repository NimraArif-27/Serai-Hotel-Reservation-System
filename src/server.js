const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bookingRoutes = require('./routes/booking');
const feedbackRoutes = require('./routes/feedback');
const roomRoutes = require('./routes/room'); 


const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/serai', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/contact', require('./routes/contact'));
app.use('/api/feedback', feedbackRoutes);

app.use(express.json());
app.use('/api/bookings', bookingRoutes);

app.use('/api/rooms', roomRoutes);



// Start the server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
